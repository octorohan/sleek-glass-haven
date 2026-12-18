import { expect, test } from '@playwright/test';

const EXCLUDED_TERMS = [
  'vercel',
  'finesse',
  'governor',
  'inspire',
  'codeforces',
  'product management',
];

const FEATURED_SLUGS = [
  'intent2motion',
  'inferencehub',
  'irpa',
  'bilingual-slm',
  'financial-analyst-mcp',
];

test.describe('SEO, AI Crawler Visibility & Browser Security', () => {
  test('01. Crawler & AI discovery files serve cleanly with zero Vercel references', async ({
    request,
  }) => {
    const endpoints = [
      '/robots.txt',
      '/sitemap.xml',
      '/llms.txt',
      '/llms-full.txt',
      '/.well-known/security.txt',
    ];

    const bodies: Record<string, string> = {};
    for (const ep of endpoints) {
      const resp = await request.get(ep);
      expect(resp.status(), `Expected 200 OK for ${ep}`).toBe(200);
      const body = await resp.text();
      expect(body.trim().length, `Expected non-empty body for ${ep}`).toBeGreaterThan(20);
      const lower = body.toLowerCase();
      for (const term of EXCLUDED_TERMS) {
        expect(lower, `${ep} must not contain "${term}"`).not.toContain(term);
      }
      bodies[ep] = body;
    }

    // Verify search & AI retrieval bots are explicitly allowed in robots.txt
    const robots = bodies['/robots.txt'];
    for (const bot of [
      'Googlebot',
      'Google-Extended',
      'OAI-SearchBot',
      'ChatGPT-User',
      'GPTBot',
      'ClaudeBot',
      'Claude-Web',
      'Anthropic-AI',
      'PerplexityBot',
      'Bingbot',
      'Applebot',
    ]) {
      expect(robots).toContain(`User-agent: ${bot}`);
    }
    expect(robots).toContain('Allow: /');
    expect(robots).toContain('Sitemap: /sitemap.xml');

    // Verify sitemap URLs are host-agnostic relative paths covering all primary routes
    const sitemap = bodies['/sitemap.xml'];
    for (const path of ['<loc>/</loc>', '<loc>/projects</loc>', ...FEATURED_SLUGS.map((s) => `<loc>/work/${s}</loc>`)]) {
      expect(sitemap).toContain(path);
    }

    // Verify llms.txt & llms-full.txt include core verified identity and repos
    for (const key of ['/llms.txt', '/llms-full.txt'] as const) {
      const text = bodies[key];
      expect(text).toContain('Rohan Datusalia');
      expect(text).toContain('IIT Kharagpur');
      expect(text).toContain('ChengshiLiHe');
      expect(text).toContain('https://github.com/octorohan/intent2Motion');
      expect(text).toContain('https://github.com/octorohan/InferenceHub');
      expect(text).toContain('https://github.com/octorohan/Intelligent-Research-Paper-Assistant');
      expect(text).toContain('https://github.com/octorohan/Efficient-Multilingual-SLM');
      expect(text).toContain('https://github.com/octorohan/financial-analyst-mcp');
    }
  });

  test('02. Non-JS AI & search crawler sees complete semantic HTML, JSON-LD, and llms.txt link', async ({
    browser,
  }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();

    try {
      await page.goto('/', { waitUntil: 'domcontentloaded' });

      const title = await page.title();
      expect(title).toContain('Rohan Datusalia');

      // Pre-rendered semantic fallback inside #root for bots that do not execute JS
      const mainText = await page.locator('#root main').innerText();
      for (const expected of [
        'Rohan Datusalia',
        'ChengshiLiHe',
        'Intent2Motion',
        'InferenceHub',
        'Intelligent Research Paper Assistant',
        'Efficient Bilingual Small Language Model',
        'AI Financial Analyst',
      ]) {
        expect(mainText).toContain(expected);
      }

      const lowerBody = (await page.locator('body').innerText()).toLowerCase();
      for (const term of EXCLUDED_TERMS) {
        expect(lowerBody).not.toContain(term);
      }

      // Verify JSON-LD @graph parses cleanly
      const jsonLdScripts = await page
        .locator('script[type="application/ld+json"]')
        .allInnerTexts();
      expect(jsonLdScripts.length).toBeGreaterThanOrEqual(1);
      const parsed = JSON.parse(jsonLdScripts[0]) as { '@graph'?: Array<{ '@type'?: string }> };
      expect(Array.isArray(parsed['@graph'])).toBe(true);
      const types = new Set(parsed['@graph']!.map((n) => n['@type']));
      expect(types.has('Person')).toBe(true);
      expect(types.has('ProfilePage')).toBe(true);

      // Verify Open Graph, Twitter, Referrer Policy, CSP meta, and llms.txt discovery link
      await expect(page.locator('link[rel="alternate"][type="text/plain"]')).toHaveAttribute(
        'href',
        '/llms.txt'
      );
      await expect(page.locator('meta[name="referrer"]')).toHaveAttribute(
        'content',
        'strict-origin-when-cross-origin'
      );
      await expect(page.locator('meta[http-equiv="Content-Security-Policy"]')).toHaveCount(1);
      await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
        'content',
        /Rohan Datusalia/
      );
      await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute(
        'content',
        'summary_large_image'
      );

      // Verify no inline onload event handler on Google Fonts link
      const inlineOnload = await page.locator('[onload]').count();
      expect(inlineOnload).toBe(0);
    } finally {
      await context.close();
    }
  });

  test('03. Runtime CSP, mixed-content guard, dynamic per-route SEO, and zero console errors', async ({
    page,
  }) => {
    test.setTimeout(90_000);

    const cspViolations: Array<{
      violatedDirective: string;
      effectiveDirective: string;
      blockedURI: string;
    }> = [];
    const pageErrors: string[] = [];
    const consoleErrors: string[] = [];

    await page.addInitScript(() => {
      (window as unknown as { __cspViolations: unknown[] }).__cspViolations = [];
      window.addEventListener('securitypolicyviolation', (e) => {
        (window as unknown as { __cspViolations: unknown[] }).__cspViolations.push({
          violatedDirective: e.violatedDirective,
          effectiveDirective: e.effectiveDirective,
          blockedURI: e.blockedURI,
        });
      });
    });

    page.on('pageerror', (err) => pageErrors.push(err.message));
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });

    const flushCspViolations = async () => {
      const items = await page.evaluate(
        () => (window as unknown as { __cspViolations: typeof cspViolations }).__cspViolations ?? []
      );
      cspViolations.push(...items);
    };

    const assertRouteHeadIntegrity = async (expectedPath: string, shouldIndex: boolean) => {
      const info = await page.evaluate(() => {
        const canonical = document.querySelector('link[rel="canonical"]')?.getAttribute('href') ?? '';
        const ogUrl = document.querySelector('meta[property="og:url"]')?.getAttribute('content') ?? '';
        const robots = document.querySelector('meta[name="robots"]')?.getAttribute('content') ?? '';
        const insecureSubresources: string[] = [];
        for (const el of document.querySelectorAll('script[src], link[href], img[src], iframe[src]')) {
          const val = el.getAttribute('src') ?? el.getAttribute('href') ?? '';
          if (val.startsWith('http://') && !val.startsWith('http://127.0.0.1')) {
            insecureSubresources.push(val);
          }
        }
        const unsafeBlankLinks: string[] = [];
        for (const a of document.querySelectorAll('a[target="_blank"]')) {
          const rel = (a.getAttribute('rel') ?? '').toLowerCase();
          if (!rel.includes('noopener') || !rel.includes('noreferrer')) {
            unsafeBlankLinks.push(a.getAttribute('href') ?? '(empty)');
          }
        }
        return {
          title: document.title,
          canonical,
          ogUrl,
          robots,
          origin: window.location.origin,
          headHtml: document.head.innerHTML.toLowerCase(),
          insecureSubresources,
          unsafeBlankLinks,
        };
      });

      const expectedAbsolute = `${info.origin}${expectedPath === '/' ? '/' : expectedPath}`;
      expect(info.canonical).toBe(expectedAbsolute);
      expect(info.ogUrl).toBe(expectedAbsolute);
      expect(info.headHtml).not.toContain('vercel');
      expect(info.insecureSubresources).toEqual([]);
      expect(info.unsafeBlankLinks).toEqual([]);
      if (shouldIndex) {
        expect(info.robots).toContain('index');
        expect(info.robots).not.toContain('noindex');
      } else {
        expect(info.robots).toContain('noindex');
        expect(info.robots).toContain('nofollow');
      }
      return info.title;
    };

    // 1. Home + Hero 3D arm + Experience YouTube embed + Selected Work
    await page.goto('/', { waitUntil: 'networkidle' });
    await page.waitForTimeout(500);
    const homeTitle = await assertRouteHeadIntegrity('/', true);
    expect(homeTitle).toContain('Rohan Datusalia');

    await page.locator('button[aria-label="Reset scene"]').click();
    await page.waitForTimeout(250);
    await page.locator('#hero button', { hasText: 'Pick up the cube' }).click();
    await page.waitForTimeout(250);
    await page.locator('button[aria-label="Reset scene"]').click();
    await page.waitForTimeout(300);

    // Experience Watch it work -> open YouTube embed -> switch back cleanly
    await page.locator('#experience button', { hasText: 'Watch it work' }).click();
    await page.locator('#experience button', { hasText: 'Actual Internship Footage' }).click();
    await expect(page.locator('#experience iframe')).toHaveAttribute(
      'src',
      /https:\/\/www\.youtube-nocookie\.com\/embed\/Nq-7zlZv7U4/
    );
    await page.waitForTimeout(300);
    await page.locator('#experience button', { hasText: 'How it works' }).click();
    await flushCspViolations();

    // 2. Project archive route
    await page.goto('/projects', { waitUntil: 'networkidle' });
    await page.waitForTimeout(250);
    const archiveTitle = await assertRouteHeadIntegrity('/projects', true);
    expect(archiveTitle).toContain('All Projects Archive');
    await flushCspViolations();

    // 3. Case studies
    for (const [slug, expectedTitle] of [
      ['inferencehub', 'InferenceHub'],
      ['irpa', 'Intelligent Research Paper Assistant'],
    ] as const) {
      await page.goto(`/work/${slug}`, { waitUntil: 'networkidle' });
      await page.waitForTimeout(250);
      const csTitle = await assertRouteHeadIntegrity(`/work/${slug}`, true);
      expect(csTitle).toContain(expectedTitle);
      expect(csTitle).toContain('Rohan Datusalia');
      const dynamicLd = await page.locator('#route-structured-data').textContent();
      expect(dynamicLd).toBeTruthy();
      expect(() => JSON.parse(dynamicLd!)).not.toThrow();
      await flushCspViolations();
    }

    // 4. 404 route sets noindex, nofollow
    await page.goto('/nonexistent-test-route', { waitUntil: 'networkidle' });
    await page.waitForTimeout(200);
    const notFoundTitle = await assertRouteHeadIntegrity('/nonexistent-test-route', false);
    expect(notFoundTitle).toContain('Page Not Found');
    await flushCspViolations();

    expect(cspViolations, 'Expected zero CSP violations across all routes').toEqual([]);
    expect(pageErrors, 'Expected zero uncaught page errors').toEqual([]);
    expect(consoleErrors, 'Expected zero console errors across all routes').toEqual([]);
  });
});
