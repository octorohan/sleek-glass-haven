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
    expect(robots).toContain('Sitemap: https://rohanportfolio-xi.vercel.app/sitemap.xml');

    // Verify sitemap uses valid Sitemaps 0.9 namespace & absolute URLs for all primary routes
    const sitemap = bodies['/sitemap.xml'];
    expect(sitemap).toContain('xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"');
    for (const url of [
      '<loc>https://rohanportfolio-xi.vercel.app/</loc>',
      '<loc>https://rohanportfolio-xi.vercel.app/projects</loc>',
      ...FEATURED_SLUGS.map((slug) => `<loc>https://rohanportfolio-xi.vercel.app/work/${slug}</loc>`),
    ]) {
      expect(sitemap).toContain(url);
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
      expect(title).toContain('IIT Kharagpur (IIT KGP)');

      // Pre-rendered semantic fallback inside #root for bots that do not execute JS
      const mainText = await page.locator('#root main').innerText();
      for (const expected of [
        'Rohan Datusalia',
        'IIT Kharagpur (IIT KGP)',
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
      const parsed = JSON.parse(jsonLdScripts[0]) as {
        '@graph'?: Array<{
          '@type'?: string;
          description?: string;
          affiliation?: { alternateName?: string[] };
        }>;
      };
      expect(Array.isArray(parsed['@graph'])).toBe(true);
      const types = new Set(parsed['@graph']!.map((n) => n['@type']));
      expect(types.has('Person')).toBe(true);
      expect(types.has('ProfilePage')).toBe(true);
      const person = parsed['@graph']!.find((item) => item['@type'] === 'Person');
      expect(person?.description).toContain('IIT KGP');
      expect(person?.affiliation?.alternateName).toContain('IIT KGP');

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
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
        'href',
        'https://rohanportfolio-xi.vercel.app/'
      );
      await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
        'content',
        /Rohan Datusalia/
      );
      await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute(
        'content',
        'summary_large_image'
      );

      // Verify no inline onload event handler on Google Fonts link & zero stale /favicon.ico link
      const inlineOnload = await page.locator('[onload]').count();
      expect(inlineOnload).toBe(0);
      await expect(page.locator('link[href="/favicon.ico"]')).toHaveCount(0);
      await expect(page.locator('link[rel="icon"][href="/favicon.svg"]')).toHaveCount(1);

      // Verify direct static pre-rendered sub-routes return custom HTML without JS execution
      for (const [route, expectedHeading, expectedLdType] of [
        ['/projects', 'All Projects Archive', 'CollectionPage'],
        ['/work/intent2motion', 'Intent2Motion', 'SoftwareSourceCode'],
        ['/work/inferencehub', 'InferenceHub', 'SoftwareSourceCode'],
        ['/work/irpa', 'Intelligent Research Paper Assistant', 'SoftwareSourceCode'],
        ['/work/bilingual-slm', 'Efficient Bilingual Small Language Model', 'SoftwareSourceCode'],
        ['/work/financial-analyst-mcp', 'AI Financial Analyst', 'SoftwareSourceCode'],
      ] as const) {
        const resp = await page.goto(`${route}/`, { waitUntil: 'domcontentloaded' });
        expect(resp?.status(), `Direct static fetch ${route}/ must succeed`).toBe(200);
        expect(await page.title()).toContain(expectedHeading);
        const routeMain = await page.locator('#root main').innerText();
        expect(routeMain).toContain(expectedHeading);
        const ldRaw = await page.locator('script[type="application/ld+json"]').first().innerText();
        const ld = JSON.parse(ldRaw) as { '@type'?: string };
        expect(ld['@type']).toBe(expectedLdType);
      }

      // Verify static 404.html fallback page sets noindex, nofollow on both robots and googlebot
      const nfResp = await page.goto('/404.html', { waitUntil: 'domcontentloaded' });
      expect(nfResp?.status()).toBe(200);
      expect(await page.title()).toContain('Page Not Found');
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
      await expect(page.locator('meta[name="googlebot"]')).toHaveAttribute('content', /noindex/);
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
    const failedLocalResponses: string[] = [];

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
    page.on('response', (resp) => {
      const url = resp.url();
      if (url.startsWith('http://127.0.0.1:4185/') && resp.status() >= 400) {
        failedLocalResponses.push(`${resp.status()} ${url}`);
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
        const googlebot =
          document.querySelector('meta[name="googlebot"]')?.getAttribute('content') ?? '';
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
          googlebot,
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
        expect(info.googlebot).toContain('index');
        expect(info.googlebot).not.toContain('noindex');
      } else {
        expect(info.robots).toContain('noindex');
        expect(info.robots).toContain('nofollow');
        expect(info.googlebot).toContain('noindex');
        expect(info.googlebot).toContain('nofollow');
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

    // 3. All 5 Case Studies (including lazy GatewaySimulator & Recharts SlmAblationChart)
    for (const [slug, expectedTitle] of [
      ['intent2motion', 'Intent2Motion'],
      ['inferencehub', 'InferenceHub'],
      ['irpa', 'Intelligent Research Paper Assistant'],
      ['bilingual-slm', 'Efficient Bilingual Small Language Model'],
      ['financial-analyst-mcp', 'AI Financial Analyst'],
    ] as const) {
      await page.goto(`/work/${slug}`, { waitUntil: 'networkidle' });
      await page.waitForTimeout(300);
      const csTitle = await assertRouteHeadIntegrity(`/work/${slug}`, true);
      expect(csTitle).toContain(expectedTitle);
      expect(csTitle).toContain('Rohan Datusalia');
      const dynamicLd = await page.locator('#route-structured-data').textContent();
      expect(dynamicLd).toBeTruthy();
      expect(() => JSON.parse(dynamicLd!)).not.toThrow();
      if (slug === 'bilingual-slm') {
        await expect(page.locator('svg.recharts-surface')).toBeVisible();
      }
      await flushCspViolations();
    }

    // 4. Unknown case study & 404 route set noindex, nofollow on both robots & googlebot
    await page.goto('/work/does-not-exist', { waitUntil: 'networkidle' });
    await page.waitForTimeout(200);
    expect(await assertRouteHeadIntegrity('/work/does-not-exist', false)).toContain('Case Study Not Found');
    await flushCspViolations();

    await page.goto('/nonexistent-test-route', { waitUntil: 'networkidle' });
    await page.waitForTimeout(200);
    const notFoundTitle = await assertRouteHeadIntegrity('/nonexistent-test-route', false);
    expect(notFoundTitle).toContain('Page Not Found');
    await flushCspViolations();

    expect(cspViolations, 'Expected zero CSP violations across all routes').toEqual([]);
    expect(pageErrors, 'Expected zero uncaught page errors').toEqual([]);
    expect(consoleErrors, 'Expected zero console errors across all routes').toEqual([]);
    expect(failedLocalResponses, 'Expected zero 4xx/5xx local asset/route responses').toEqual([]);
  });
});
