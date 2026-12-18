import { expect, test, type Locator, type Page } from '@playwright/test';

const PROJECT_CARDS = [
  {
    id: 'inferencehub',
    tabText: 'InferenceHub',
    caseSlug: 'inferencehub',
    caseTitle: 'InferenceHub — Scalable LLM API Gateway',
    repoHref: 'https://github.com/octorohan/InferenceHub',
    pinStops: [0.0, 0.045, 0.095, 0.145, 0.185],
    hash: '#inferencehub',
  },
  {
    id: 'research-assistant',
    tabText: 'Research Assistant',
    caseSlug: 'irpa',
    caseTitle: 'Intelligent Research Paper Assistant',
    repoHref: 'https://github.com/octorohan/Intelligent-Research-Paper-Assistant',
    pinStops: [0.275, 0.32, 0.365, 0.41, 0.45],
    hash: '#research-assistant',
  },
  {
    id: 'bilingual-llm',
    tabText: 'Bilingual LLM',
    caseSlug: 'bilingual-slm',
    caseTitle: 'Efficient Bilingual Small Language Model',
    repoHref: 'https://github.com/octorohan/Efficient-Multilingual-SLM',
    pinStops: [0.545, 0.59, 0.635, 0.68, 0.72],
    hash: '#bilingual-llm',
  },
  {
    id: 'financial-analyst',
    tabText: 'Financial Analyst',
    caseSlug: 'financial-analyst-mcp',
    caseTitle: 'AI Financial Analyst (MCP & Multi-Agent)',
    repoHref: 'https://github.com/octorohan/financial-analyst-mcp',
    pinStops: [0.815, 0.855, 0.895, 0.935, 0.965],
    hash: '#financial-analyst',
  },
];

async function scrollToPinRel(page: Page, rel: number) {
  await page.evaluate((targetRel) => {
    const spacer = document.querySelector('#projects .pin-spacer');
    if (!spacer) throw new Error('Missing #projects .pin-spacer');
    const stTop = spacer.getBoundingClientRect().top + window.scrollY - 64;
    const maxTravel = Math.round(window.innerHeight * 2.55);
    window.scrollTo({ top: stTop + targetRel * maxTravel, behavior: 'auto' });
  }, rel);
  await page.waitForTimeout(580);
}

async function assertElementUnblockedAtCenter(page: Page, locator: Locator) {
  await expect(locator).toBeVisible();
  let box = await locator.boundingBox();
  expect(box).not.toBeNull();
  const vp = page.viewportSize() ?? { width: 1440, height: 900 };
  if (box!.y < 64 || box!.y + box!.height > vp.height) {
    await locator.scrollIntoViewIfNeeded();
    await page.waitForTimeout(120);
    box = await locator.boundingBox();
  }
  const cx = box!.x + box!.width / 2;
  const cy = box!.y + box!.height / 2;

  const check = await page.evaluate(
    ([el, x, y]) => {
      if (!el) return { ok: false, reason: 'missing element' };
      const topEl = document.elementFromPoint(x, y);
      const stack = document.elementsFromPoint(x, y).slice(0, 5).map((n) => ({
        tag: n.tagName.toLowerCase(),
        id: n.id || null,
        cls: typeof n.className === 'string' ? n.className.slice(0, 60) : '',
        pe: getComputedStyle(n).pointerEvents,
      }));
      const ok = topEl !== null && (el === topEl || el.contains(topEl));
      return { ok, stack };
    },
    [await locator.elementHandle(), cx, cy] as const
  );

  expect(check.ok, `Pointer intercepted at (${cx},${cy}): ${JSON.stringify(check.stack)}`).toBe(
    true
  );
}

test.describe('Portfolio V4.2 Release Verification', () => {
  test('01. Zero console errors, removed items excluded, Resume PDF & static integrity', async ({
    page,
    request,
  }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });

    await page.goto('/', { waitUntil: 'networkidle' });
    await page.waitForTimeout(400);

    const forbidden = [
      'finesse',
      'governor',
      'codeforces',
      'open iit product management',
      'inspire scholarship',
    ];
    const bodyText = (await page.locator('body').innerText()).toLowerCase();
    for (const phrase of forbidden) {
      expect(bodyText).not.toContain(phrase);
    }

    const pdfResp = await request.get('/Rohan_Resume.pdf');
    expect(pdfResp.status()).toBe(200);
    expect(pdfResp.headers()['content-type'] ?? '').toContain('application/pdf');
    const pdfBuf = await pdfResp.body();
    expect(pdfBuf.subarray(0, 5).toString('ascii')).toBe('%PDF-');

    const portraitResp = await request.get('/images/rohan-portrait.webp');
    expect(portraitResp.status()).toBe(200);

    expect(errors).toEqual([]);
  });

  test('02. CRITICAL FIX: Real clicks & elementsFromPoint on Read case study and GitHub across 0/25/50/75/100% progress', async ({
    page,
  }) => {
    test.setTimeout(90_000);
    await page.goto('/', { waitUntil: 'networkidle' });
    await page.waitForTimeout(400);

    for (const card of PROJECT_CARDS) {
      for (const stop of card.pinStops) {
        await scrollToPinRel(page, stop);

        const caseLink = page.locator(`#${card.id} a`, { hasText: 'Read case study' });
        const ghLink = page.locator(`#${card.id} a`, { hasText: 'GitHub' });

        await assertElementUnblockedAtCenter(page, caseLink);
        await assertElementUnblockedAtCenter(page, ghLink);

        await expect(caseLink).toHaveAttribute('href', `/work/${card.caseSlug}`);
        await expect(ghLink).toHaveAttribute('href', card.repoHref);
        await expect(ghLink).toHaveAttribute('target', '_blank');
        await expect(ghLink).toHaveAttribute('rel', /noopener/);

        // Trial click verifies Playwright hit-test passes cleanly without force:true
        await caseLink.click({ trial: true });
        await ghLink.click({ trial: true });
      }
    }

    // Ctrl/Cmd + click opens Case Study natively in a new tab
    await page.locator(`#projects nav button`, { hasText: 'InferenceHub' }).click();
    await page.waitForTimeout(250);
    const [newTab] = await Promise.all([
      page.context().waitForEvent('page'),
      page.locator('#inferencehub a', { hasText: 'Read case study' }).click({ modifiers: ['ControlOrMeta'] }),
    ]);
    await expect(newTab).toHaveURL(/\/work\/inferencehub$/);
    await newTab.close();

    // Real navigation click from every card -> Case Study -> Back to overview (and browser goBack)
    for (const card of PROJECT_CARDS) {
      await page.locator(`#projects nav button`, { hasText: card.tabText }).click();
      await page.waitForTimeout(250);

      const caseLink = page.locator(`#${card.id} a`, { hasText: 'Read case study' });
      await caseLink.click();
      await expect(page).toHaveURL(new RegExp(`/work/${card.caseSlug}$`));
      await expect(page.locator('main h1')).toContainText(card.caseTitle);

      // Click GitHub link href verification inside case study
      const csGitHub = page.locator('header a', { hasText: 'Source on GitHub' });
      await expect(csGitHub).toHaveAttribute('href', card.repoHref);

      // Return via Back to overview button & verify restored card + active links
      await page.locator('main button', { hasText: 'Back to overview' }).click();
      await expect(page).toHaveURL(new RegExp(`^http://127\\.0\\.0\\.1:4185/(${card.hash})?$`));
      await page.waitForTimeout(350);

      const restoredCaseLink = page.locator(`#${card.id} a`, { hasText: 'Read case study' });
      await assertElementUnblockedAtCenter(page, restoredCaseLink);
      await assertElementUnblockedAtCenter(
        page,
        page.locator(`#${card.id} a`, { hasText: 'GitHub' })
      );
    }

    // Verify native browser Back button returns cleanly from /work/irpa to home
    await page.locator(`#projects nav button`, { hasText: 'Research Assistant' }).click();
    await page.waitForTimeout(200);
    await page.locator('#research-assistant a', { hasText: 'Read case study' }).click();
    await expect(page).toHaveURL(/\/work\/irpa$/);
    await page.goBack();
    await expect(page).toHaveURL(/^http:\/\/127\.0\.0\.1:4185\//);
    await page.waitForTimeout(350);
    await assertElementUnblockedAtCenter(
      page,
      page.locator('#research-assistant a', { hasText: 'Read case study' })
    );
  });

  test('03. Stacked card reverse scroll, direct nav, refresh midway, and hash synchronization', async ({
    page,
  }) => {
    await page.goto('/', { waitUntil: 'networkidle' });
    await page.waitForTimeout(400);

    // Direct tab jumps across cards without intermediate flicker blocking
    await page.locator('#projects nav button', { hasText: 'Bilingual LLM' }).click();
    await page.waitForTimeout(300);
    await expect(page).toHaveURL(/#bilingual-llm$/);
    await assertElementUnblockedAtCenter(
      page,
      page.locator('#bilingual-llm a', { hasText: 'Read case study' })
    );

    // Refresh directly at /#bilingual-llm
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForTimeout(750);
    await expect(page.locator('#bilingual-llm')).toBeVisible();
    await assertElementUnblockedAtCenter(
      page,
      page.locator('#bilingual-llm a', { hasText: 'Read case study' })
    );

    // Backward-compatible hash /#bilingual-slm also selects Project 03
    await page.goto('/#bilingual-slm', { waitUntil: 'networkidle' });
    await page.waitForTimeout(750);
    await expect(page.locator('#bilingual-llm')).toBeVisible();
    expect(await page.locator('#bilingual-llm').getAttribute('aria-hidden')).toBeNull();

    // Wheel scroll downward and reverse upward
    await page.mouse.move(720, 450);
    await page.mouse.wheel(0, 820);
    await page.waitForTimeout(600);
    await expect(page.locator('#financial-analyst')).toBeVisible();
    await assertElementUnblockedAtCenter(
      page,
      page.locator('#financial-analyst a', { hasText: 'Read case study' })
    );

    await page.mouse.wheel(0, -1400);
    await page.waitForTimeout(700);
    await assertElementUnblockedAtCenter(
      page,
      page.locator('#research-assistant a', { hasText: 'Read case study' })
    );

    // Skip to tools
    await page.locator('#projects button', { hasText: 'Skip to tools' }).click();
    await expect
      .poll(
        () => page.locator('#tools-heading').evaluate((el) => el.getBoundingClientRect().top),
        { timeout: 3000 }
      )
      .toBeLessThan(280);
    const toolsTop = await page
      .locator('#tools-heading')
      .evaluate((el) => el.getBoundingClientRect().top);
    expect(toolsTop).toBeGreaterThanOrEqual(40);
    expect(toolsTop).toBeLessThan(280);
  });

  test('04. Hero interactive 3D robot commands, edge sequences & links', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' });
    await page.waitForTimeout(1000);

    // Interrupt auto-demo immediately with Reset, wait briefly
    await page.locator('button[aria-label="Reset scene"]').click();
    await page.waitForTimeout(300);

    // Wave -> Move cube -> Pick up -> Place -> Return -> Reset sequence
    await page.locator('#hero button', { hasText: 'Wave hello' }).click();
    await page.waitForTimeout(350);
    await page.locator('#hero button', { hasText: 'Pick up the cube' }).click();
    await page.waitForTimeout(200);
    await page.locator('button[aria-label="Reset scene"]').click();
    await page.waitForTimeout(600);
    await expect(page.locator('#hero')).toContainText(/Ready|Resetting/);

    // Invalid/context-aware placement before picking cube up should handle cleanly
    await page.locator('#hero button', { hasText: 'Place it on the shelf' }).click();
    await page.waitForTimeout(400);

    // Check Gazebo & How it works links
    await expect(
      page.locator('#hero a', { hasText: 'Watch actual Gazebo demo' })
    ).toHaveAttribute('href', 'https://youtu.be/Nq-7zlZv7U4');
    await expect(page.locator('#hero a', { hasText: 'How it works' })).toHaveAttribute(
      'href',
      '/work/intent2motion'
    );
    await expect(page.locator('#hero a', { hasText: 'Explore my work' })).toHaveAttribute(
      'href',
      '#projects'
    );
    await expect(page.locator('#hero a', { hasText: 'Get in touch' })).toHaveAttribute(
      'href',
      '#contact'
    );
  });

  test('05. Professional Experience defaults, tabs, nodes, commands, and video playback stop', async ({
    page,
  }) => {
    await page.goto('/#experience', { waitUntil: 'networkidle' });
    await page.waitForTimeout(550);

    const exp = page.locator('#experience');
    const tabButtons = exp.locator('button', { hasText: /How it works|Watch it work/ });
    expect(await tabButtons.nth(0).innerText()).toContain('How it works');
    expect(await tabButtons.nth(1).innerText()).toContain('Watch it work');
    await expect(exp.locator('iframe')).toHaveCount(0);

    // Click commands inside How it works
    await exp.locator('button', { hasText: '"Wave hello"' }).click();
    await expect(exp).toContainText(/Fast path/i);
    await exp.locator('button', { hasText: '"Pick it up"' }).click();
    await expect(exp).toContainText(/clarification/i);

    // Switch to Watch it work -> start embed -> switch back -> confirm embed unmounted
    await tabButtons.nth(1).click();
    await exp.locator('button', { hasText: 'Actual Internship Footage' }).click();
    await expect(exp.locator('iframe')).toHaveCount(1);
    await expect(exp.locator('iframe')).toHaveAttribute(
      'src',
      /youtube-nocookie\.com\/embed\/Nq-7zlZv7U4/
    );

    await tabButtons.nth(0).click();
    await expect(exp.locator('iframe')).toHaveCount(0);

    // Action links
    await expect(exp.locator('a', { hasText: 'Watch demo' })).toHaveAttribute(
      'href',
      'https://youtu.be/Nq-7zlZv7U4'
    );
    await expect(exp.locator('a', { hasText: 'GitHub' })).toHaveAttribute(
      'href',
      'https://github.com/octorohan/intent2Motion'
    );
    await exp.locator('a', { hasText: 'Explore the engineering' }).click();
    await expect(page).toHaveURL(/\/work\/intent2motion$/);
  });

  test('06. Diagram interactivity across all 4 cards persists cleanly across minor scrolls', async ({
    page,
  }) => {
    await page.goto('/', { waitUntil: 'networkidle' });
    await page.waitForTimeout(450);

    // 01 InferenceHub (lands at 85% stage -> already in backup recovery mode -> Restore -> switch to Lowest cost)
    await page.locator('#projects nav button', { hasText: 'InferenceHub' }).click();
    await page.waitForTimeout(250);
    await page.locator('#inferencehub button', { hasText: 'Restore server' }).click();
    await expect(page.locator('#inferencehub')).toContainText('Request completed cleanly');
    await page.locator('#inferencehub button', { hasText: 'Lowest cost' }).click();
    await expect(page.locator('#inferencehub')).toContainText('local server');
    await page.mouse.wheel(0, 30);
    await page.waitForTimeout(200);
    await expect(page.locator('#inferencehub')).toContainText('local server');

    // 02 Research Assistant (lands at 85% with newer evidence shown -> Hide -> Check -> switch question)
    await page.locator('#projects nav button', { hasText: 'Research Assistant' }).click();
    await page.waitForTimeout(250);
    await page.locator('#research-assistant button', { hasText: 'Name change' }).click();
    const hideBtn = page.locator('#research-assistant button', { hasText: 'Hide newer check' });
    if (await hideBtn.isVisible()) {
      await hideBtn.click();
    }
    await page.locator('#research-assistant button', { hasText: 'Check newer evidence' }).click();
    await expect(page.locator('#research-assistant')).toContainText(
      'Public release changelogs match the documented January 30 transition'
    );

    // 03 Bilingual LLM
    await page.locator('#projects nav button', { hasText: 'Bilingual LLM' }).click();
    await page.waitForTimeout(250);
    await page.locator('#bilingual-llm button', { hasText: /^Hindi$/ }).click();
    await expect(page.locator('#bilingual-llm')).toContainText('नमस्ते दुनिया');

    // 04 Financial Analyst
    await page.locator('#projects nav button', { hasText: 'Financial Analyst' }).click();
    await page.waitForTimeout(250);
    await page.locator('#financial-analyst button', { hasText: 'Compare volatility' }).click();
    await page.locator('#financial-analyst button', { hasText: 'NVDA vs AMD' }).click();
    await expect(page.locator('#financial-analyst')).toContainText('annualized volatility');
  });

  test('07. Navbar, dark/light theme persistence, Contact mailto/copy, About & Footer', async ({
    page,
    context,
  }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto('/', { waitUntil: 'networkidle' });

    // Theme toggle + persistence across reload
    const themeBtn = page.locator('header button[aria-label*="theme" i]');
    await themeBtn.click();
    await page.waitForTimeout(250);
    await expect(page.locator('html')).not.toHaveClass(/dark/);
    await page.reload({ waitUntil: 'networkidle' });
    await expect(page.locator('html')).not.toHaveClass(/dark/);
    await themeBtn.click();
    await expect(page.locator('html')).toHaveClass(/dark/);

    // About Clapperboard toggle
    await page.locator('#about button').click();
    await expect(page.locator('#about')).toContainText('24fps');

    // Contact links & Clipboard copy
    await expect(page.locator('#contact a', { hasText: 'Hire me' })).toHaveAttribute(
      'href',
      /^mailto:rohanforprogramming@gmail\.com\?subject=/
    );
    await expect(page.locator('#contact a', { hasText: 'Discuss a project' })).toHaveAttribute(
      'href',
      /^mailto:rohanforprogramming@gmail\.com\?subject=/
    );

    const copyBtn = page.locator('#contact button[title="Copy email address"]');
    await copyBtn.click();
    await expect(copyBtn).toContainText('Email copied');
    const copiedText = await page.evaluate(() => navigator.clipboard.readText());
    expect(copiedText).toBe('rohanforprogramming@gmail.com');

    // Navbar section navigation & cross-page return
    await page.locator('header nav[aria-label="Primary navigation"] a', { hasText: 'About' }).click();
    await page.waitForTimeout(450);
    await expect(page).toHaveURL(/#about$/);
  });

  test('08. Archive (/projects) filters, interactive links, and Case Study accordions/refresh', async ({
    page,
  }) => {
    await page.goto('/projects', { waitUntil: 'networkidle' });
    await expect(page.locator('main h1')).toContainText('All Projects');

    const tabs = page.locator('[role="tablist"] button[role="tab"]');
    const allCount = await page.locator('main article').count();
    expect(allCount).toBeGreaterThanOrEqual(14);

    await tabs.filter({ hasText: 'Robotics' }).click();
    expect(await page.locator('main article').count()).toBe(1);

    await tabs.filter({ hasText: 'All' }).click();
    expect(await page.locator('main article').count()).toBe(allCount);

    // Every archive GitHub link has target=_blank and github.com/octorohan
    const archiveGhLinks = page.locator('main article a', { hasText: 'GitHub' });
    const countGh = await archiveGhLinks.count();
    for (let i = 0; i < countGh; i++) {
      const href = await archiveGhLinks.nth(i).getAttribute('href');
      expect(href).toMatch(/^https:\/\/github\.com\/octorohan\//);
    }

    // Direct load & reload on case study + interactive accordion + trace
    await page.goto('/work/inferencehub', { waitUntil: 'networkidle' });
    await page.reload({ waitUntil: 'networkidle' });
    await expect(page.locator('main h1')).toContainText('InferenceHub — Scalable LLM API Gateway');
    await page.locator('main button', { hasText: 'Trace sample request' }).click();
    await expect(page.locator('main button', { hasText: 'Stop trace' })).toBeVisible();
    await page.locator('main button', { hasText: 'Stop trace' }).click();
  });

  test('09a. Desktop & Tablet viewports (1920..768, Zoom 125%/150%, Keyboard, Reduced Motion)', async ({
    browser,
  }) => {
    test.setTimeout(90_000);
    const desktopAndTablet = [
      { w: 1920, h: 1080, desktop: true },
      { w: 1536, h: 864, desktop: true },
      { w: 1440, h: 900, desktop: true },
      { w: 1366, h: 768, desktop: true },
      { w: 1280, h: 720, desktop: true },
      { w: 1024, h: 768, desktop: true },
      { w: 768, h: 1024, desktop: false },
    ];

    for (const vp of desktopAndTablet) {
      const ctx = await browser.newContext({ viewport: { width: vp.w, height: vp.h } });
      const page = await ctx.newPage();
      await page.goto('/', { waitUntil: 'networkidle' });
      await page.waitForTimeout(300);

      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth
      );
      expect(overflow, `Horizontal overflow at ${vp.w}x${vp.h}`).toBeLessThanOrEqual(0);

      if (vp.desktop) {
        await page.locator('#projects nav button', { hasText: 'InferenceHub' }).click();
        await page.waitForTimeout(250);
        const box = await page.locator('#inferencehub').boundingBox();
        expect(box).not.toBeNull();
        expect(box!.y + box!.height, `Card clipped bottom at ${vp.w}x${vp.h}`).toBeLessThanOrEqual(
          vp.h
        );
      }
      await assertElementUnblockedAtCenter(
        page,
        page.locator('#inferencehub a', { hasText: 'Read case study' })
      );
      await ctx.close();
    }

    // Browser zoom simulation (125% & 150% at 1440x900)
    for (const zoomPct of [1.25, 1.5]) {
      const zCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      const zPage = await zCtx.newPage();
      await zPage.goto('/', { waitUntil: 'networkidle' });
      await zPage.evaluate((z) => {
        (document.documentElement.style as unknown as { zoom: string }).zoom = String(z);
      }, zoomPct);
      await zPage.waitForTimeout(250);
      await zPage.locator('#projects nav button', { hasText: 'InferenceHub' }).click();
      await zPage.waitForTimeout(250);
      await assertElementUnblockedAtCenter(
        zPage,
        zPage.locator('#inferencehub a', { hasText: 'Read case study' })
      );
      await zCtx.close();
    }

    // Keyboard-only focus & Enter activation
    const kbCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const kbPage = await kbCtx.newPage();
    await kbPage.goto('/', { waitUntil: 'networkidle' });
    await kbPage.locator('#projects nav button', { hasText: 'InferenceHub' }).click();
    await kbPage.waitForTimeout(250);
    const activeCaseLink = kbPage.locator('#inferencehub a', { hasText: 'Read case study' });
    await activeCaseLink.focus();
    await expect(activeCaseLink).toBeFocused();
    await kbPage.keyboard.press('Enter');
    await expect(kbPage).toHaveURL(/\/work\/inferencehub$/);
    await kbCtx.close();

    // Reduced-motion context check
    const rmCtx = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      reducedMotion: 'reduce',
    });
    const rmPage = await rmCtx.newPage();
    await rmPage.goto('/', { waitUntil: 'networkidle' });
    expect(await rmPage.locator('#projects .pin-spacer').count()).toBe(0);
    await rmCtx.close();
  });

  test('09b. Mobile viewports (430, 390, 375, 360) & responsive hamburger menu', async ({
    browser,
  }) => {
    test.setTimeout(90_000);
    const mobiles = [
      { w: 430, h: 932 },
      { w: 390, h: 844 },
      { w: 375, h: 812 },
      { w: 360, h: 800 },
    ];

    for (const vp of mobiles) {
      const ctx = await browser.newContext({ viewport: { width: vp.w, height: vp.h } });
      const page = await ctx.newPage();
      await page.goto('/', { waitUntil: 'networkidle' });
      await page.waitForTimeout(250);

      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth
      );
      expect(overflow, `Horizontal overflow at ${vp.w}x${vp.h}`).toBeLessThanOrEqual(0);

      const menuBtn = page.locator('header button[aria-label="Open menu"]');
      await menuBtn.click();
      await expect(page.locator('header nav[aria-label="Mobile navigation"]')).toBeVisible();
      await page
        .locator('header nav[aria-label="Mobile navigation"] a', { hasText: 'Projects' })
        .click();
      await assertElementUnblockedAtCenter(
        page,
        page.locator('#inferencehub a', { hasText: 'Read case study' })
      );
      await ctx.close();
    }
  });
});
