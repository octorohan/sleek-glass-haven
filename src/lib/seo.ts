export interface PageSeoOptions {
  title: string;
  description: string;
  path: string;
  type?: 'website' | 'article';
  noindex?: boolean;
  structuredData?: Record<string, unknown> | null;
}

const DEFAULT_SEO: PageSeoOptions = {
  title: 'Rohan Datusalia — AI Engineer | Agentic Systems, ML Infrastructure & Robotics',
  description:
    'Rohan Datusalia — AI Engineer from IIT Kharagpur (2027), building agentic AI systems, LLM inference infrastructure, small language models, and ROS 2 robotics.',
  path: '/',
  type: 'website',
};

const ROUTE_LD_ID = 'route-structured-data';

function upsertMeta(selector: string, attrs: Record<string, string>, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(selector);
  if (!el) {
    el = document.createElement('meta');
    for (const [k, v] of Object.entries(attrs)) {
      el.setAttribute(k, v);
    }
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertLink(rel: string, href: string) {
  let el = document.head.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`);
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

export function applyRouteSeo(opts: PageSeoOptions): () => void {
  const origin = window.location.origin;
  const canonicalUrl = `${origin}${opts.path.startsWith('/') ? opts.path : `/${opts.path}`}`;

  const robotsDirective = opts.noindex
    ? 'noindex, nofollow'
    : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';

  document.title = opts.title;
  upsertMeta('meta[name="description"]', { name: 'description' }, opts.description);
  upsertMeta('meta[name="robots"]', { name: 'robots' }, robotsDirective);
  upsertMeta('meta[name="googlebot"]', { name: 'googlebot' }, robotsDirective);
  upsertMeta('meta[property="og:type"]', { property: 'og:type' }, opts.type ?? 'website');
  upsertMeta('meta[property="og:title"]', { property: 'og:title' }, opts.title);
  upsertMeta('meta[property="og:description"]', { property: 'og:description' }, opts.description);
  upsertMeta('meta[property="og:url"]', { property: 'og:url' }, canonicalUrl);
  upsertMeta('meta[property="og:image"]', { property: 'og:image' }, `${origin}/og-image.png`);
  upsertMeta('meta[name="twitter:title"]', { name: 'twitter:title' }, opts.title);
  upsertMeta(
    'meta[name="twitter:description"]',
    { name: 'twitter:description' },
    opts.description
  );
  upsertMeta('meta[name="twitter:image"]', { name: 'twitter:image' }, `${origin}/og-image.png`);
  upsertLink('canonical', canonicalUrl);

  const existingLd = document.getElementById(ROUTE_LD_ID);
  if (existingLd) existingLd.remove();
  if (opts.structuredData) {
    const ldScript = document.createElement('script');
    ldScript.id = ROUTE_LD_ID;
    ldScript.type = 'application/ld+json';
    ldScript.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      ...opts.structuredData,
    });
    document.head.appendChild(ldScript);
  }

  return () => {
    const currentLd = document.getElementById(ROUTE_LD_ID);
    if (currentLd) currentLd.remove();
    const homeUrl = `${window.location.origin}/`;
    const defaultRobots =
      'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';
    document.title = DEFAULT_SEO.title;
    upsertMeta('meta[name="description"]', { name: 'description' }, DEFAULT_SEO.description);
    upsertMeta('meta[name="robots"]', { name: 'robots' }, defaultRobots);
    upsertMeta('meta[name="googlebot"]', { name: 'googlebot' }, defaultRobots);
    upsertMeta('meta[property="og:type"]', { property: 'og:type' }, 'website');
    upsertMeta('meta[property="og:title"]', { property: 'og:title' }, DEFAULT_SEO.title);
    upsertMeta(
      'meta[property="og:description"]',
      { property: 'og:description' },
      DEFAULT_SEO.description
    );
    upsertMeta('meta[property="og:url"]', { property: 'og:url' }, homeUrl);
    upsertMeta('meta[name="twitter:title"]', { name: 'twitter:title' }, DEFAULT_SEO.title);
    upsertMeta(
      'meta[name="twitter:description"]',
      { name: 'twitter:description' },
      DEFAULT_SEO.description
    );
    upsertLink('canonical', homeUrl);
  };
}
