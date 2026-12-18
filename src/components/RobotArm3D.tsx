import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

export type CubeLocation = 'table' | 'held' | 'shelf';
export type ArmStage = 'idle' | 'understand' | 'plan' | 'execute';

export interface RobotArmSceneCommand {
  id: number;
  type: 'pick' | 'place' | 'return' | 'wave' | 'reset';
}

export interface RobotArm3DProps {
  cubeLocation: CubeLocation;
  cubeTablePos: { x: number; z: number };
  pendingCommand: RobotArmSceneCommand | null;
  onStageChange: (stage: ArmStage, statusText: string) => void;
  onCubeLocationChange: (loc: CubeLocation) => void;
  onCubeTablePosChange: (pos: { x: number; z: number }) => void;
  onCommandComplete: (cmdId: number, statusText: string) => void;
  onUserInteract?: () => void;
  isVisible: boolean;
}

// Arm base and link geometry in scene units (approx. 5x ROS URDF scale for studio framing)
const BASE_X = -0.58;
const BASE_Z = 0.02;
const SHOULDER_Y = 0.44;
const L1 = 1.16;
const L2 = 1.02;
const L_WRIST = 0.36;
const CUBE_SIZE = 0.21;
const SHELF_POS = { x: 0.92, y: 0.48, z: -0.54 };

// Joint angle pose tuple: [baseYaw, shoulder, elbow, wristRoll, gripOpen (0..1)]
interface JointPose {
  yaw: number;
  shoulder: number;
  elbow: number;
  wristPitch: number;
  wristRoll: number;
  grip: number;
}

const HOME_POSE: JointPose = {
  yaw: -0.18,
  shoulder: 1.05,
  elbow: -1.78,
  wristPitch: 0.73, // keeps gripper pointing downward (shoulder + elbow + wristPitch = 0)
  wristRoll: 0,
  grip: 1,
};

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function lerpAngle(a: number, b: number, t: number): number {
  let diff = b - a;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  return a + diff * t;
}

function solveGripperIK(
  worldX: number,
  worldY_pinch: number,
  worldZ: number,
  grip: number,
  desiredRoll = 0
): JointPose {
  const dx = worldX - BASE_X;
  const dz = worldZ - BASE_Z;
  const yaw = Math.atan2(-dz, dx);
  let r = Math.hypot(dx, dz);
  let yW = worldY_pinch + L_WRIST - SHOULDER_Y;

  const minR = Math.abs(L1 - L2) + 0.08;
  const maxR = L1 + L2 - 0.04;
  const d = Math.hypot(r, yW);
  if (d > maxR) {
    const scale = maxR / d;
    r *= scale;
    yW *= scale;
  } else if (d < minR && d > 1e-5) {
    const scale = minR / d;
    r *= scale;
    yW *= scale;
  }

  const dSq = r * r + yW * yW;
  const cosBeta = clamp((dSq - L1 * L1 - L2 * L2) / (2 * L1 * L2), -1, 1);
  const elbow = -Math.acos(cosBeta); // elbow-up configuration
  const k1 = L1 + L2 * Math.cos(elbow);
  const k2 = L2 * Math.sin(elbow);
  const shoulder = Math.atan2(yW, r) - Math.atan2(k2, k1);
  const wristPitch = -(shoulder + elbow);

  return {
    yaw,
    shoulder,
    elbow,
    wristPitch,
    wristRoll: desiredRoll,
    grip,
  };
}

function clampCubeToWorkspace(x: number, z: number): { x: number; z: number } {
  // Keep on tabletop front/right reach zone, avoiding shelf pillar and arm pedestal
  let cx = clamp(x, -0.15, 1.25);
  let cz = clamp(z, -0.18, 0.96);

  const dx = cx - BASE_X;
  const dz = cz - BASE_Z;
  const dist = Math.hypot(dx, dz);
  const minDist = 0.72;
  const maxDist = 1.62;
  if (dist < minDist) {
    const scale = minDist / (dist || 0.001);
    cx = BASE_X + dx * scale;
    cz = BASE_Z + dz * scale;
  } else if (dist > maxDist) {
    const scale = maxDist / dist;
    cx = BASE_X + dx * scale;
    cz = BASE_Z + dz * scale;
  }

  cx = clamp(cx, -0.15, 1.25);
  cz = clamp(cz, -0.18, 0.96);
  return { x: Number(cx.toFixed(3)), z: Number(cz.toFixed(3)) };
}

interface MotionKeyframe {
  duration: number;
  pose: JointPose;
  stage?: ArmStage;
  status?: string;
  onReach?: () => void;
}

const RobotArm3D: React.FC<RobotArm3DProps> = ({
  cubeLocation,
  cubeTablePos,
  pendingCommand,
  onStageChange,
  onCubeLocationChange,
  onCubeTablePosChange,
  onCommandComplete,
  onUserInteract,
  isVisible,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);

  // Latest callbacks in refs so Three.js RAF never uses stale closures
  const callbacksRef = useRef({
    onStageChange,
    onCubeLocationChange,
    onCubeTablePosChange,
    onCommandComplete,
    onUserInteract,
  });
  callbacksRef.current = {
    onStageChange,
    onCubeLocationChange,
    onCubeTablePosChange,
    onCommandComplete,
    onUserInteract,
  };

  const stateRef = useRef({
    cubeLocation,
    cubeTablePos,
    isVisible,
  });
  stateRef.current = { cubeLocation, cubeTablePos, isVisible };

  const runtimeRef = useRef<{
    enqueueCommand: (cmd: RobotArmSceneCommand) => void;
    syncCubeVisual: (loc: CubeLocation, pos: { x: number; z: number }) => void;
    wake: () => void;
  } | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 560;
    const height = container.clientHeight || 420;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 30);
    let camAzimuth = 0.54;
    let camElevation = 0.52;
    const camDistance = 4.35;
    const camTarget = new THREE.Vector3(0.22, 0.42, 0.02);

    const updateCamera = () => {
      const horiz = camDistance * Math.cos(camElevation);
      camera.position.set(
        camTarget.x + horiz * Math.sin(camAzimuth),
        camTarget.y + camDistance * Math.sin(camElevation),
        camTarget.z + horiz * Math.cos(camAzimuth)
      );
      camera.lookAt(camTarget);
    };
    updateCamera();

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = false;
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.touchAction = 'pan-y';
    container.appendChild(renderer.domElement);

    // Track disposable resources
    const disposables: Array<{ dispose: () => void }> = [];
    const track = <T extends { dispose: () => void }>(res: T): T => {
      disposables.push(res);
      return res;
    };

    // Studio Lighting
    const hemiLight = new THREE.HemisphereLight(0xe2e8f0, 0x1e293b, 0.85);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.5);
    keyLight.position.set(2.8, 5.2, 3.6);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 512;
    keyLight.shadow.mapSize.height = 512;
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 14;
    const d = 2.6;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x58e6d9, 0.5);
    rimLight.position.set(-3.2, 2.5, -2.8);
    scene.add(rimLight);

    // Lightweight satin metallic & matte studio materials (fast GLSL compile)
    const tableMat = track(
      new THREE.MeshPhongMaterial({
        color: 0x161a22,
        shininess: 18,
        specular: 0x222938,
      })
    );
    const armDarkMat = track(
      new THREE.MeshPhongMaterial({
        color: 0x333a47,
        shininess: 55,
        specular: 0x64748b,
      })
    );
    const armLightMetalMat = track(
      new THREE.MeshPhongMaterial({
        color: 0xcbd5e1,
        shininess: 85,
        specular: 0xf8fafc,
      })
    );
    const jointAccentMat = track(
      new THREE.MeshPhongMaterial({
        color: 0xd97706,
        shininess: 48,
        specular: 0xfbbf24,
      })
    );
    const gripperFingerMat = track(
      new THREE.MeshPhongMaterial({
        color: 0x94a3b8,
        shininess: 70,
        specular: 0xe2e8f0,
      })
    );
    const shelfMat = track(
      new THREE.MeshPhongMaterial({
        color: 0x222834,
        shininess: 35,
        specular: 0x475569,
      })
    );
    const cubeMat = track(
      new THREE.MeshPhongMaterial({
        color: 0xdc2626,
        shininess: 42,
        specular: 0xfca5a5,
        emissive: 0x3b0808,
      })
    );
    const ringMat = track(
      new THREE.MeshBasicMaterial({
        color: 0x58e6d9,
        transparent: true,
        opacity: 0.38,
        side: THREE.DoubleSide,
      })
    );
    const trajMat = track(
      new THREE.LineBasicMaterial({
        color: 0x58e6d9,
        transparent: true,
        opacity: 0.72,
      })
    );

    // Workbench
    const tableGeo = track(new THREE.BoxGeometry(3.4, 0.14, 2.5));
    const tableMesh = new THREE.Mesh(tableGeo, tableMat);
    tableMesh.position.set(0.28, -0.07, 0.05);
    tableMesh.receiveShadow = true;
    scene.add(tableMesh);

    const gridHelper = new THREE.GridHelper(2.4, 16, 0x334155, 0x1e293b);
    gridHelper.position.set(0.28, 0.002, 0.05);
    scene.add(gridHelper);

    // Shelf Assembly
    const shelfGroup = new THREE.Group();
    shelfGroup.position.set(SHELF_POS.x, 0, SHELF_POS.z);
    scene.add(shelfGroup);

    const pillarGeo = track(new THREE.CylinderGeometry(0.055, 0.07, SHELF_POS.y - 0.04, 20));
    const pillarMesh = new THREE.Mesh(pillarGeo, armLightMetalMat);
    pillarMesh.position.set(0, (SHELF_POS.y - 0.04) / 2, 0);
    pillarMesh.castShadow = true;
    pillarMesh.receiveShadow = true;
    shelfGroup.add(pillarMesh);

    const shelfDeckGeo = track(new THREE.BoxGeometry(0.68, 0.04, 0.56));
    const shelfDeck = new THREE.Mesh(shelfDeckGeo, shelfMat);
    shelfDeck.position.set(0, SHELF_POS.y - 0.02, 0);
    shelfDeck.castShadow = true;
    shelfDeck.receiveShadow = true;
    shelfGroup.add(shelfDeck);

    const padRingGeo = track(new THREE.RingGeometry(0.14, 0.17, 32));
    const shelfPad = new THREE.Mesh(padRingGeo, ringMat);
    shelfPad.rotation.x = -Math.PI / 2;
    shelfPad.position.set(0, SHELF_POS.y + 0.002, 0);
    shelfGroup.add(shelfPad);

    // Cube target ring on tabletop
    const tableRing = new THREE.Mesh(padRingGeo, ringMat);
    tableRing.rotation.x = -Math.PI / 2;
    tableRing.position.set(stateRef.current.cubeTablePos.x, 0.003, stateRef.current.cubeTablePos.z);
    scene.add(tableRing);

    // Soft radial contact-shadow discs (zero shadow-map render pass cost)
    const shadowCanvas = document.createElement('canvas');
    shadowCanvas.width = 64;
    shadowCanvas.height = 64;
    const sctx = shadowCanvas.getContext('2d');
    if (sctx) {
      const grad = sctx.createRadialGradient(32, 32, 2, 32, 32, 32);
      grad.addColorStop(0, 'rgba(0,0,0,0.48)');
      grad.addColorStop(0.65, 'rgba(0,0,0,0.16)');
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      sctx.fillStyle = grad;
      sctx.fillRect(0, 0, 64, 64);
    }
    const contactShadowTex = track(new THREE.CanvasTexture(shadowCanvas));
    const baseShadowMat = track(
      new THREE.MeshBasicMaterial({
        map: contactShadowTex,
        transparent: true,
        depthWrite: false,
      })
    );
    const cubeShadowMat = track(
      new THREE.MeshBasicMaterial({
        map: contactShadowTex,
        transparent: true,
        depthWrite: false,
      })
    );

    const discGeo = track(new THREE.CircleGeometry(0.46, 20));
    const baseContactShadow = new THREE.Mesh(discGeo, baseShadowMat);
    baseContactShadow.rotation.x = -Math.PI / 2;
    baseContactShadow.position.set(BASE_X, 0.0025, BASE_Z);
    scene.add(baseContactShadow);

    const pillarContactShadow = new THREE.Mesh(discGeo, baseShadowMat);
    pillarContactShadow.rotation.x = -Math.PI / 2;
    pillarContactShadow.scale.setScalar(0.65);
    pillarContactShadow.position.set(SHELF_POS.x, 0.0025, SHELF_POS.z);
    scene.add(pillarContactShadow);

    const cubeContactShadow = new THREE.Mesh(discGeo, cubeShadowMat);
    cubeContactShadow.rotation.x = -Math.PI / 2;
    cubeContactShadow.scale.setScalar(0.42);
    cubeContactShadow.position.set(stateRef.current.cubeTablePos.x, 0.0025, stateRef.current.cubeTablePos.z);
    scene.add(cubeContactShadow);

    const cubeWorldPosTmp = new THREE.Vector3();

    // Red Cube
    const cubeGeo = track(new THREE.BoxGeometry(CUBE_SIZE, CUBE_SIZE, CUBE_SIZE));
    const cubeMesh = new THREE.Mesh(cubeGeo, cubeMat);
    cubeMesh.castShadow = true;
    cubeMesh.receiveShadow = true;
    scene.add(cubeMesh);

    // Crisp wireframe edge highlight on cube for crispness at any angle
    const edgesGeo = track(new THREE.EdgesGeometry(cubeGeo));
    const edgesMat = track(
      new THREE.LineBasicMaterial({ color: 0xfca5a5, transparent: true, opacity: 0.35 })
    );
    const cubeEdges = new THREE.LineSegments(edgesGeo, edgesMat);
    cubeMesh.add(cubeEdges);

    // Trajectory arc line
    const trajGeo = track(new THREE.BufferGeometry());
    const trajPoints = new Float32Array(28 * 3);
    trajGeo.setAttribute('position', new THREE.BufferAttribute(trajPoints, 3));
    const trajLine = new THREE.Line(trajGeo, trajMat);
    trajLine.visible = false;
    scene.add(trajLine);

    // === 6-DOF ARTICULATED ROBOTIC ARM HIERARCHY ===
    const armRoot = new THREE.Group();
    armRoot.position.set(BASE_X, 0, BASE_Z);
    scene.add(armRoot);

    // Fixed pedestal flange
    const baseFlangeGeo = track(new THREE.CylinderGeometry(0.28, 0.32, 0.08, 32));
    const baseFlange = new THREE.Mesh(baseFlangeGeo, armDarkMat);
    baseFlange.position.y = 0.04;
    baseFlange.castShadow = true;
    baseFlange.receiveShadow = true;
    armRoot.add(baseFlange);

    const boltGeo = track(new THREE.CylinderGeometry(0.018, 0.018, 0.02, 10));
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2;
      const bolt = new THREE.Mesh(boltGeo, armLightMetalMat);
      bolt.position.set(Math.cos(angle) * 0.24, 0.085, Math.sin(angle) * 0.24);
      armRoot.add(bolt);
    }

    // Joint 1: Base Yaw Turret
    const baseYawGroup = new THREE.Group();
    baseYawGroup.position.y = 0.08;
    armRoot.add(baseYawGroup);

    const turretGeo = track(new THREE.CylinderGeometry(0.19, 0.22, 0.28, 28));
    const turretMesh = new THREE.Mesh(turretGeo, armDarkMat);
    turretMesh.position.y = 0.14;
    turretMesh.castShadow = true;
    baseYawGroup.add(turretMesh);

    const collarGeo = track(new THREE.CylinderGeometry(0.20, 0.20, 0.03, 28));
    const baseCollar = new THREE.Mesh(collarGeo, jointAccentMat);
    baseCollar.position.y = 0.03;
    baseYawGroup.add(baseCollar);

    // Shoulder clevis brackets
    const clevisGeo = track(new THREE.BoxGeometry(0.18, 0.14, 0.22));
    const shoulderClevis = new THREE.Mesh(clevisGeo, armLightMetalMat);
    shoulderClevis.position.y = 0.34;
    shoulderClevis.castShadow = true;
    baseYawGroup.add(shoulderClevis);

    // Joint 2: Shoulder Pitch Group (centered at local y = 0.36 => world y = 0.44)
    const shoulderGroup = new THREE.Group();
    shoulderGroup.position.set(0, SHOULDER_Y - 0.08, 0);
    baseYawGroup.add(shoulderGroup);

    const shoulderDrumGeo = track(new THREE.CylinderGeometry(0.125, 0.125, 0.26, 24));
    const shoulderDrum = new THREE.Mesh(shoulderDrumGeo, armDarkMat);
    shoulderDrum.rotation.x = Math.PI / 2;
    shoulderDrum.castShadow = true;
    shoulderGroup.add(shoulderDrum);

    const capGeo1 = track(new THREE.CylinderGeometry(0.085, 0.085, 0.275, 24));
    const shoulderCap = new THREE.Mesh(capGeo1, jointAccentMat);
    shoulderCap.rotation.x = Math.PI / 2;
    shoulderGroup.add(shoulderCap);

    // Upper Arm Link (L1 along +X)
    const upperArmGeo = track(new THREE.CylinderGeometry(0.072, 0.086, L1, 20));
    const upperArmMesh = new THREE.Mesh(upperArmGeo, armDarkMat);
    upperArmMesh.rotation.z = -Math.PI / 2;
    upperArmMesh.position.set(L1 / 2, 0, 0);
    upperArmMesh.castShadow = true;
    shoulderGroup.add(upperArmMesh);

    const upperSpineGeo = track(new THREE.BoxGeometry(L1 * 0.7, 0.04, 0.13));
    const upperSpine = new THREE.Mesh(upperSpineGeo, armLightMetalMat);
    upperSpine.position.set(L1 / 2, 0, 0);
    upperSpine.castShadow = true;
    shoulderGroup.add(upperSpine);

    // Joint 3: Elbow Pitch Group at (L1, 0, 0)
    const elbowGroup = new THREE.Group();
    elbowGroup.position.set(L1, 0, 0);
    shoulderGroup.add(elbowGroup);

    const elbowDrumGeo = track(new THREE.CylinderGeometry(0.1, 0.1, 0.21, 24));
    const elbowDrum = new THREE.Mesh(elbowDrumGeo, armDarkMat);
    elbowDrum.rotation.x = Math.PI / 2;
    elbowDrum.castShadow = true;
    elbowGroup.add(elbowDrum);

    const elbowCapGeo = track(new THREE.CylinderGeometry(0.068, 0.068, 0.225, 24));
    const elbowCap = new THREE.Mesh(elbowCapGeo, jointAccentMat);
    elbowCap.rotation.x = Math.PI / 2;
    elbowGroup.add(elbowCap);

    // Forearm Link (L2 along +X)
    const forearmGeo = track(new THREE.CylinderGeometry(0.056, 0.068, L2, 20));
    const forearmMesh = new THREE.Mesh(forearmGeo, armDarkMat);
    forearmMesh.rotation.z = -Math.PI / 2;
    forearmMesh.position.set(L2 / 2, 0, 0);
    forearmMesh.castShadow = true;
    elbowGroup.add(forearmMesh);

    const foreCollarGeo = track(new THREE.CylinderGeometry(0.066, 0.066, 0.04, 20));
    const foreCollar = new THREE.Mesh(foreCollarGeo, armLightMetalMat);
    foreCollar.rotation.z = -Math.PI / 2;
    foreCollar.position.set(L2 - 0.12, 0, 0);
    elbowGroup.add(foreCollar);

    // Joint 4: Wrist Pitch Group at (L2, 0, 0)
    const wristPitchGroup = new THREE.Group();
    wristPitchGroup.position.set(L2, 0, 0);
    elbowGroup.add(wristPitchGroup);

    const wristDrumGeo = track(new THREE.CylinderGeometry(0.074, 0.074, 0.15, 20));
    const wristDrum = new THREE.Mesh(wristDrumGeo, armLightMetalMat);
    wristDrum.rotation.x = Math.PI / 2;
    wristDrum.castShadow = true;
    wristPitchGroup.add(wristDrum);

    // Joint 5: Wrist Roll Group extending downward along -Y
    const wristRollGroup = new THREE.Group();
    wristPitchGroup.add(wristRollGroup);

    const wristStemGeo = track(new THREE.CylinderGeometry(0.048, 0.054, 0.16, 20));
    const wristStem = new THREE.Mesh(wristStemGeo, armDarkMat);
    wristStem.position.set(0, -0.09, 0);
    wristStem.castShadow = true;
    wristRollGroup.add(wristStem);

    const wristRingGeo = track(new THREE.CylinderGeometry(0.058, 0.058, 0.024, 20));
    const wristRing = new THREE.Mesh(wristRingGeo, jointAccentMat);
    wristRing.position.set(0, -0.17, 0);
    wristRollGroup.add(wristRing);

    // Parallel Gripper Crossbar
    const gripperBarGeo = track(new THREE.BoxGeometry(0.07, 0.045, 0.28));
    const gripperBar = new THREE.Mesh(gripperBarGeo, armLightMetalMat);
    gripperBar.position.set(0, -0.205, 0);
    gripperBar.castShadow = true;
    wristRollGroup.add(gripperBar);

    // Gripper Pinch Anchor (world attachment point for held cube at y = -0.36 = -L_WRIST)
    const gripAttachAnchor = new THREE.Group();
    gripAttachAnchor.position.set(0, -L_WRIST, 0);
    wristRollGroup.add(gripAttachAnchor);

    // Two parallel articulating fingers along +-Z
    const fingerGeo = track(new THREE.BoxGeometry(0.048, 0.18, 0.024));
    const fingerPadGeo = track(new THREE.BoxGeometry(0.044, 0.12, 0.01));

    const leftFinger = new THREE.Mesh(fingerGeo, gripperFingerMat);
    leftFinger.position.set(0, -0.31, -0.13);
    leftFinger.castShadow = true;
    const leftPad = new THREE.Mesh(fingerPadGeo, armDarkMat);
    leftPad.position.set(0, -0.02, 0.012);
    leftFinger.add(leftPad);
    wristRollGroup.add(leftFinger);

    const rightFinger = new THREE.Mesh(fingerGeo, gripperFingerMat);
    rightFinger.position.set(0, -0.31, 0.13);
    rightFinger.castShadow = true;
    const rightPad = new THREE.Mesh(fingerPadGeo, armDarkMat);
    rightPad.position.set(0, -0.02, -0.012);
    rightFinger.add(rightPad);
    wristRollGroup.add(rightFinger);

    // Theme adaptation function
    const applyThemeColors = () => {
      const isDark = document.documentElement.classList.contains('dark');
      tableMat.color.setHex(isDark ? 0x161a22 : 0xe2e8f0);
      shelfMat.color.setHex(isDark ? 0x222834 : 0xcbd5e1);
      armDarkMat.color.setHex(isDark ? 0x333a47 : 0x334155);
      armLightMetalMat.color.setHex(isDark ? 0xcbd5e1 : 0x94a3b8);
      ringMat.color.setHex(isDark ? 0x58e6d9 : 0x0f766e);
      trajMat.color.setHex(isDark ? 0x58e6d9 : 0x0f766e);
      rimLight.color.setHex(isDark ? 0x58e6d9 : 0x0f766e);
      rimLight.intensity = isDark ? 0.55 : 0.35;
      hemiLight.intensity = isDark ? 0.85 : 1.05;
      gridHelper.material.opacity = isDark ? 0.45 : 0.35;
      (gridHelper.material as THREE.Material).transparent = true;
    };
    applyThemeColors();

    const themeObserver = new MutationObserver(() => {
      applyThemeColors();
      wake();
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });

    // Current joint pose
    const currentPose: JointPose = { ...HOME_POSE };

    const applyPoseToArm = (pose: JointPose) => {
      baseYawGroup.rotation.y = pose.yaw;
      shoulderGroup.rotation.z = pose.shoulder;
      elbowGroup.rotation.z = pose.elbow;
      wristPitchGroup.rotation.z = pose.wristPitch;
      wristRollGroup.rotation.y = pose.wristRoll;

      // Grip open offset: 0 (closed cleanly onto CUBE_SIZE=0.21 -> z=+-0.117) .. 1 (open z=+-0.165)
      const fingerZ = 0.116 + clamp(pose.grip, 0, 1) * 0.048;
      leftFinger.position.z = -fingerZ;
      rightFinger.position.z = fingerZ;
    };

    const syncCubeVisual = (loc: CubeLocation, tablePos: { x: number; z: number }) => {
      tableRing.position.set(tablePos.x, 0.003, tablePos.z);
      tableRing.visible = loc === 'table';
      shelfPad.visible = loc !== 'shelf';

      if (loc === 'held') {
        if (cubeMesh.parent !== gripAttachAnchor) {
          gripAttachAnchor.add(cubeMesh);
        }
        cubeMesh.position.set(0, 0, 0);
        cubeMesh.rotation.set(0, 0, 0);
      } else {
        if (cubeMesh.parent !== scene) {
          scene.add(cubeMesh);
        }
        cubeMesh.rotation.set(0, 0, 0);
        if (loc === 'shelf') {
          cubeMesh.position.set(SHELF_POS.x, SHELF_POS.y + CUBE_SIZE / 2, SHELF_POS.z);
          cubeContactShadow.position.set(SHELF_POS.x, SHELF_POS.y + 0.0025, SHELF_POS.z);
          cubeShadowMat.opacity = 0.9;
        } else {
          cubeMesh.position.set(tablePos.x, CUBE_SIZE / 2, tablePos.z);
          cubeContactShadow.position.set(tablePos.x, 0.0025, tablePos.z);
          cubeShadowMat.opacity = 0.95;
        }
      }
    };

    const updateTrajectoryCurve = (startWorld: THREE.Vector3 | null, endWorld: THREE.Vector3 | null) => {
      if (!startWorld || !endWorld) {
        trajLine.visible = false;
        return;
      }
      const mid = startWorld.clone().lerp(endWorld, 0.5);
      mid.y = Math.max(startWorld.y, endWorld.y) + 0.34;
      const curve = new THREE.QuadraticBezierCurve3(startWorld, mid, endWorld);
      const pts = curve.getPoints(27);
      const posAttr = trajGeo.getAttribute('position') as THREE.BufferAttribute;
      pts.forEach((p, idx) => {
        posAttr.setXYZ(idx, p.x, p.y, p.z);
      });
      posAttr.needsUpdate = true;
      trajLine.visible = true;
    };

    applyPoseToArm(currentPose);
    syncCubeVisual(stateRef.current.cubeLocation, stateRef.current.cubeTablePos);

    // Motion queue state
    let activeQueue: MotionKeyframe[] = [];
    let currentSegment: {
      startPose: JointPose;
      keyframe: MotionKeyframe;
      elapsed: number;
    } | null = null;
    let activeCommandId: number | null = null;
    let completionText = 'Ready for a command';
    let lastLocSynced: CubeLocation = stateRef.current.cubeLocation;

    const getGripperWorldPos = (): THREE.Vector3 => {
      armRoot.updateMatrixWorld(true);
      const v = new THREE.Vector3();
      gripAttachAnchor.getWorldPosition(v);
      return v;
    };

    const buildPickKeyframes = (fromLoc: 'table' | 'shelf'): MotionKeyframe[] => {
      const target =
        fromLoc === 'shelf'
          ? { x: SHELF_POS.x, y: SHELF_POS.y + CUBE_SIZE / 2, z: SHELF_POS.z }
          : {
              x: stateRef.current.cubeTablePos.x,
              y: CUBE_SIZE / 2,
              z: stateRef.current.cubeTablePos.z,
            };

      const yawTarget = Math.atan2(-(target.z - BASE_Z), target.x - BASE_X);
      const hoverY = target.y + 0.36;
      const hoverPose = solveGripperIK(target.x, hoverY, target.z, 1, -yawTarget);
      const graspOpenPose = solveGripperIK(target.x, target.y, target.z, 1, -yawTarget);
      const graspClosedPose = solveGripperIK(target.x, target.y, target.z, 0, -yawTarget);
      const liftPose = solveGripperIK(target.x, hoverY + 0.08, target.z, 0, -yawTarget);

      return [
        {
          duration: 0.28,
          pose: { ...currentPose, grip: 1 },
          stage: 'understand',
          status: 'Finding the red cube',
        },
        {
          duration: 0.56,
          pose: hoverPose,
          stage: 'plan',
          status: 'Planning approach trajectory',
        },
        {
          duration: 0.38,
          pose: graspOpenPose,
          stage: 'execute',
          status: 'Picking up the cube',
        },
        {
          duration: 0.22,
          pose: graspClosedPose,
          stage: 'execute',
          status: 'Closing gripper',
          onReach: () => {
            lastLocSynced = 'held';
            syncCubeVisual('held', stateRef.current.cubeTablePos);
            callbacksRef.current.onCubeLocationChange('held');
          },
        },
        {
          duration: 0.42,
          pose: liftPose,
          stage: 'execute',
          status: 'Lifting the cube',
        },
      ];
    };

    const buildPlaceOnShelfKeyframes = (): MotionKeyframe[] => {
      const target = {
        x: SHELF_POS.x,
        y: SHELF_POS.y + CUBE_SIZE / 2 + 0.01,
        z: SHELF_POS.z,
      };
      const yawTarget = Math.atan2(-(target.z - BASE_Z), target.x - BASE_X);
      const carryHover = solveGripperIK(target.x, target.y + 0.34, target.z, 0, -yawTarget);
      const placeClosed = solveGripperIK(target.x, target.y, target.z, 0, -yawTarget);
      const placeOpen = solveGripperIK(target.x, target.y, target.z, 1, -yawTarget);
      const retract = solveGripperIK(target.x, target.y + 0.32, target.z, 1, -yawTarget);

      return [
        {
          duration: 0.62,
          pose: carryHover,
          stage: 'execute',
          status: 'Moving toward the shelf',
        },
        {
          duration: 0.38,
          pose: placeClosed,
          stage: 'execute',
          status: 'Lowering onto the shelf',
        },
        {
          duration: 0.2,
          pose: placeOpen,
          stage: 'execute',
          status: 'Releasing the cube',
          onReach: () => {
            lastLocSynced = 'shelf';
            syncCubeVisual('shelf', stateRef.current.cubeTablePos);
            callbacksRef.current.onCubeLocationChange('shelf');
          },
        },
        {
          duration: 0.34,
          pose: retract,
          stage: 'execute',
          status: 'Retracting cleanly',
        },
        {
          duration: 0.52,
          pose: HOME_POSE,
          stage: 'execute',
          status: 'Returning to ready pose',
        },
      ];
    };

    const buildReturnToTableKeyframes = (): MotionKeyframe[] => {
      const target = {
        x: stateRef.current.cubeTablePos.x,
        y: CUBE_SIZE / 2 + 0.005,
        z: stateRef.current.cubeTablePos.z,
      };
      const yawTarget = Math.atan2(-(target.z - BASE_Z), target.x - BASE_X);
      const carryHover = solveGripperIK(target.x, target.y + 0.38, target.z, 0, -yawTarget);
      const placeClosed = solveGripperIK(target.x, target.y, target.z, 0, -yawTarget);
      const placeOpen = solveGripperIK(target.x, target.y, target.z, 1, -yawTarget);
      const retract = solveGripperIK(target.x, target.y + 0.32, target.z, 1, -yawTarget);

      return [
        {
          duration: 0.62,
          pose: carryHover,
          stage: 'execute',
          status: 'Moving over the table',
        },
        {
          duration: 0.38,
          pose: placeClosed,
          stage: 'execute',
          status: 'Placing cube on the table',
        },
        {
          duration: 0.2,
          pose: placeOpen,
          stage: 'execute',
          status: 'Opening gripper',
          onReach: () => {
            lastLocSynced = 'table';
            syncCubeVisual('table', stateRef.current.cubeTablePos);
            callbacksRef.current.onCubeLocationChange('table');
          },
        },
        {
          duration: 0.32,
          pose: retract,
          stage: 'execute',
          status: 'Retracting cleanly',
        },
        {
          duration: 0.5,
          pose: HOME_POSE,
          stage: 'execute',
          status: 'Returning to ready pose',
        },
      ];
    };

    const enqueueCommand = (cmd: RobotArmSceneCommand) => {
      activeQueue = [];
      currentSegment = null;
      activeCommandId = cmd.id;
      const loc = stateRef.current.cubeLocation;

      if (cmd.type === 'reset') {
        lastLocSynced = 'table';
        syncCubeVisual('table', stateRef.current.cubeTablePos);
        trajLine.visible = false;
        completionText = 'Ready for a command';
        activeQueue = [
          {
            duration: 0.45,
            pose: HOME_POSE,
            stage: 'execute',
            status: 'Resetting workspace',
          },
        ];
        wake();
        return;
      }

      if (cmd.type === 'pick') {
        if (loc === 'held') {
          completionText = 'Already holding the red cube';
          callbacksRef.current.onCommandComplete(cmd.id, completionText);
          return;
        }
        const startPt = getGripperWorldPos();
        const endPt =
          loc === 'shelf'
            ? new THREE.Vector3(SHELF_POS.x, SHELF_POS.y + CUBE_SIZE / 2, SHELF_POS.z)
            : new THREE.Vector3(
                stateRef.current.cubeTablePos.x,
                CUBE_SIZE / 2,
                stateRef.current.cubeTablePos.z
              );
        updateTrajectoryCurve(startPt, endPt);
        activeQueue = buildPickKeyframes(loc === 'shelf' ? 'shelf' : 'table');
        completionText = 'Holding the red cube';
      } else if (cmd.type === 'place') {
        const startPt = getGripperWorldPos();
        const endPt = new THREE.Vector3(SHELF_POS.x, SHELF_POS.y + CUBE_SIZE / 2, SHELF_POS.z);
        updateTrajectoryCurve(startPt, endPt);

        if (loc === 'table') {
          // Context-aware two-step: clarify and pick up first, then place on shelf
          const pickSteps = buildPickKeyframes('table');
          pickSteps[0].status = 'Picking up the cube first';
          activeQueue = [...pickSteps, ...buildPlaceOnShelfKeyframes()];
        } else if (loc === 'held') {
          activeQueue = [
            {
              duration: 0.2,
              pose: { ...currentPose },
              stage: 'plan',
              status: 'Planning shelf placement',
            },
            ...buildPlaceOnShelfKeyframes(),
          ];
        } else {
          completionText = 'Cube is already on the shelf';
          callbacksRef.current.onCommandComplete(cmd.id, completionText);
          trajLine.visible = false;
          return;
        }
        completionText = 'Cube placed on the shelf';
      } else if (cmd.type === 'return') {
        const startPt = getGripperWorldPos();
        const endPt = new THREE.Vector3(
          stateRef.current.cubeTablePos.x,
          CUBE_SIZE / 2,
          stateRef.current.cubeTablePos.z
        );
        updateTrajectoryCurve(startPt, endPt);

        if (loc === 'shelf') {
          const pickShelf = buildPickKeyframes('shelf');
          pickShelf[0].status = 'Picking up from the shelf';
          activeQueue = [...pickShelf, ...buildReturnToTableKeyframes()];
        } else if (loc === 'held') {
          activeQueue = [
            {
              duration: 0.2,
              pose: { ...currentPose },
              stage: 'plan',
              status: 'Planning return path',
            },
            ...buildReturnToTableKeyframes(),
          ];
        } else {
          completionText = 'Cube is already on the table';
          callbacksRef.current.onCommandComplete(cmd.id, completionText);
          trajLine.visible = false;
          return;
        }
        completionText = 'Cube returned to the table';
      } else if (cmd.type === 'wave') {
        trajLine.visible = false;
        const holdGrip = loc === 'held' ? 0 : 0.7;
        const waveBase: JointPose = {
          yaw: 0.08,
          shoulder: 1.28,
          elbow: -0.95,
          wristPitch: 0.85,
          wristRoll: 0,
          grip: holdGrip,
        };
        activeQueue = [
          {
            duration: 0.22,
            pose: { ...currentPose },
            stage: 'understand',
            status: 'Understanding wave gesture',
          },
          {
            duration: 0.45,
            pose: { ...waveBase, wristPitch: 0.65 },
            stage: 'plan',
            status: 'Raising arm for greeting',
          },
          {
            duration: 0.32,
            pose: { ...waveBase, yaw: 0.42, wristPitch: 1.05 },
            stage: 'execute',
            status: 'Waving hello',
          },
          {
            duration: 0.34,
            pose: { ...waveBase, yaw: -0.26, wristPitch: 0.6 },
            stage: 'execute',
            status: 'Waving hello',
          },
          {
            duration: 0.34,
            pose: { ...waveBase, yaw: 0.38, wristPitch: 1.02 },
            stage: 'execute',
            status: 'Waving hello',
          },
          {
            duration: 0.55,
            pose: { ...HOME_POSE, grip: holdGrip },
            stage: 'execute',
            status: 'Returning to ready pose',
          },
        ];
        completionText = 'Ready for a command';
      }

      wake();
    };

    // Pointer Interactions: Drag Cube OR Gentle Camera Orbit (no scroll hijacking)
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    const tablePlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -CUBE_SIZE / 2);
    const planeIntersect = new THREE.Vector3();

    let dragMode: 'none' | 'cube' | 'orbit' = 'none';
    let lastPointerX = 0;
    let lastPointerY = 0;
    let pointerDownTime = 0;

    const getNdc = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      getNdc(e.clientX, e.clientY);
      raycaster.setFromCamera(pointerNdc, camera);
      pointerDownTime = performance.now();
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;

      // Check if clicking the cube when it's on the table
      if (stateRef.current.cubeLocation === 'table') {
        const hits = raycaster.intersectObject(cubeMesh, true);
        if (hits.length > 0) {
          dragMode = 'cube';
          renderer.domElement.setPointerCapture(e.pointerId);
          renderer.domElement.style.cursor = 'grabbing';
          callbacksRef.current.onUserInteract?.();
          wake();
          return;
        }
      }

      dragMode = 'orbit';
      renderer.domElement.setPointerCapture(e.pointerId);
      renderer.domElement.style.cursor = 'grabbing';
    };

    const onPointerMove = (e: PointerEvent) => {
      if (dragMode === 'cube') {
        getNdc(e.clientX, e.clientY);
        raycaster.setFromCamera(pointerNdc, camera);
        if (raycaster.ray.intersectPlane(tablePlane, planeIntersect)) {
          const clamped = clampCubeToWorkspace(planeIntersect.x, planeIntersect.z);
          syncCubeVisual('table', clamped);
          callbacksRef.current.onCubeTablePosChange(clamped);
          wake();
        }
        return;
      }

      if (dragMode === 'orbit') {
        const dx = e.clientX - lastPointerX;
        const dy = e.clientY - lastPointerY;
        lastPointerX = e.clientX;
        lastPointerY = e.clientY;

        camAzimuth = clamp(camAzimuth - dx * 0.008, -0.35, 1.35);
        camElevation = clamp(camElevation + dy * 0.006, 0.24, 1.02);
        updateCamera();
        wake();
        return;
      }

      // Hover cursor hint
      if (stateRef.current.cubeLocation === 'table' && e.pointerType === 'mouse') {
        getNdc(e.clientX, e.clientY);
        raycaster.setFromCamera(pointerNdc, camera);
        const cubeHit = raycaster.intersectObject(cubeMesh, true);
        renderer.domElement.style.cursor = cubeHit.length > 0 ? 'grab' : 'move';
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      const wasTap = performance.now() - pointerDownTime < 220;
      const movedDist = Math.hypot(e.clientX - lastPointerX, e.clientY - lastPointerY);

      // Quick tap on the tabletop moves the cube there when resting on table (great touch UX!)
      if (
        dragMode === 'orbit' &&
        wasTap &&
        movedDist < 6 &&
        stateRef.current.cubeLocation === 'table' &&
        activeQueue.length === 0 &&
        !currentSegment
      ) {
        getNdc(e.clientX, e.clientY);
        raycaster.setFromCamera(pointerNdc, camera);
        const tableHit = raycaster.intersectObject(tableMesh, false);
        if (tableHit.length > 0 && raycaster.ray.intersectPlane(tablePlane, planeIntersect)) {
          const clamped = clampCubeToWorkspace(planeIntersect.x, planeIntersect.z);
          syncCubeVisual('table', clamped);
          callbacksRef.current.onCubeTablePosChange(clamped);
          callbacksRef.current.onStageChange('idle', 'Cube moved on table — ready to pick up');
          callbacksRef.current.onUserInteract?.();
          wake();
        }
      }

      dragMode = 'none';
      renderer.domElement.style.cursor = 'grab';
      try {
        if (renderer.domElement.hasPointerCapture(e.pointerId)) {
          renderer.domElement.releasePointerCapture(e.pointerId);
        }
      } catch {
        // Ignore if already released
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('pointercancel', onPointerUp);

    // ResizeObserver for crisp layout transitions
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = entry.contentRect.width;
        const h = entry.contentRect.height;
        if (w > 10 && h > 10) {
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          renderer.setSize(w, h);
          wake();
        }
      }
    });
    resizeObserver.observe(container);

    // Animation loop: demand-driven + auto-sleeps when completely idle
    let rafId: number | null = null;
    let lastTime = performance.now();
    let needsRender = true;
    let isDisposed = false;

    const tick = (now: number) => {
      if (isDisposed) return;
      rafId = null;

      if (!stateRef.current.isVisible || document.hidden) {
        return;
      }

      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      let animating = false;

      if (!currentSegment && activeQueue.length > 0) {
        const nextKf = activeQueue.shift()!;
        currentSegment = {
          startPose: { ...currentPose },
          keyframe: nextKf,
          elapsed: 0,
        };
        if (nextKf.stage && nextKf.status) {
          callbacksRef.current.onStageChange(nextKf.stage, nextKf.status);
        }
        animating = true;
      }

      if (currentSegment) {
        animating = true;
        currentSegment.elapsed += dt;
        const rawT = clamp(currentSegment.elapsed / Math.max(currentSegment.keyframe.duration, 0.01), 0, 1);
        const t = easeInOutCubic(rawT);

        const s = currentSegment.startPose;
        const e = currentSegment.keyframe.pose;
        currentPose.yaw = lerpAngle(s.yaw, e.yaw, t);
        currentPose.shoulder = lerpAngle(s.shoulder, e.shoulder, t);
        currentPose.elbow = lerpAngle(s.elbow, e.elbow, t);
        currentPose.wristPitch = lerpAngle(s.wristPitch, e.wristPitch, t);
        currentPose.wristRoll = lerpAngle(s.wristRoll, e.wristRoll, t);
        currentPose.grip = THREE.MathUtils.lerp(s.grip, e.grip, t);

        applyPoseToArm(currentPose);
        if (cubeMesh.parent === gripAttachAnchor) {
          cubeMesh.getWorldPosition(cubeWorldPosTmp);
          cubeContactShadow.position.set(cubeWorldPosTmp.x, 0.0025, cubeWorldPosTmp.z);
          cubeShadowMat.opacity = clamp(0.85 - cubeWorldPosTmp.y * 0.45, 0.2, 0.85);
        }

        if (rawT >= 1) {
          currentSegment.keyframe.onReach?.();
          currentSegment = null;
          if (activeQueue.length === 0 && activeCommandId !== null) {
            const doneId = activeCommandId;
            activeCommandId = null;
            trajLine.visible = false;
            callbacksRef.current.onCommandComplete(doneId, completionText);
          }
        }
        needsRender = true;
      }

      // Sync external cube pos change if idle and on table
      if (!currentSegment && activeQueue.length === 0 && stateRef.current.cubeLocation !== lastLocSynced) {
        lastLocSynced = stateRef.current.cubeLocation;
        syncCubeVisual(stateRef.current.cubeLocation, stateRef.current.cubeTablePos);
        needsRender = true;
      }

      if (needsRender) {
        renderer.render(scene, camera);
        needsRender = false;
      }

      if (animating) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const wake = () => {
      needsRender = true;
      if (!isDisposed && rafId === null && stateRef.current.isVisible && !document.hidden) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };

    const onVisibilityChange = () => {
      if (!document.hidden && stateRef.current.isVisible) {
        wake();
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    runtimeRef.current = {
      enqueueCommand,
      syncCubeVisual: (loc, pos) => {
        lastLocSynced = loc;
        syncCubeVisual(loc, pos);
        wake();
      },
      wake,
    };

    // Initial render
    wake();

    return () => {
      isDisposed = true;
      runtimeRef.current = null;
      if (rafId !== null) cancelAnimationFrame(rafId);
      themeObserver.disconnect();
      resizeObserver.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointercancel', onPointerUp);
      disposables.forEach((dItem) => dItem.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  // Forward incoming commands
  const lastCmdIdRef = useRef<number>(0);
  useEffect(() => {
    if (pendingCommand && pendingCommand.id !== lastCmdIdRef.current && runtimeRef.current) {
      lastCmdIdRef.current = pendingCommand.id;
      runtimeRef.current.enqueueCommand(pendingCommand);
    }
  }, [pendingCommand]);

  // Sync visibility and external cubeTablePos
  useEffect(() => {
    runtimeRef.current?.syncCubeVisual(cubeLocation, cubeTablePos);
  }, [cubeLocation, cubeTablePos]);

  useEffect(() => {
    if (isVisible) {
      runtimeRef.current?.wake();
    }
  }, [isVisible]);

  return (
    <div
      ref={mountRef}
      className="w-full h-full relative select-none"
      aria-label="Interactive 3D robotic arm manipulating a red cube onto a shelf"
      role="img"
    />
  );
};

export default RobotArm3D;
