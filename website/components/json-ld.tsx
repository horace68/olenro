import { GITHUB_URL } from '@/lib/github';
import { SITE_URL as BASE } from '@/lib/site-config';

/**
 * Inline a JSON-LD payload as a script tag. We use `dangerouslySetInnerHTML`
 * because Next/React would otherwise escape the JSON string, producing invalid
 * JSON-LD that Google rejects. Each schema lives in its own component so the
 * structured data is colocated with the page it describes.
 */
function JsonLd({ data }: { data: object }) {
  // Defensive: strip any closing `</script>` from string fields to avoid
  // breaking out of the script context, even though our content is all from
  // trusted constants.
  const json = JSON.stringify(data).replace(/<\/script/gi, '<\\/script');
  return (
    <script
      type="application/ld+json"
      // eslint-disable-next-line react/no-danger
      dangerouslySetInnerHTML={{ __html: json }}
    />
  );
}

/** Site-wide Organization schema (logo, sameAs). */
export function OrganizationSchema() {
  return (
    <JsonLd
      data={{
        '@context': 'https://schema.org',
        '@type': 'Organization',
        '@id': `${BASE}/#organization`,
        name: 'Olenro',
        url: BASE,
        logo: `${BASE}/olenro-logo.svg`,
        sameAs: [GITHUB_URL],
      }}
    />
  );
}

/**
 * SoftwareApplication schema for the landing page. Olenro is a free desktop
 * app for developers, so we use the DeveloperApplication subtype and a free
 * Offer (price: 0) so Google can render the "Free" badge.
 */
export function SoftwareApplicationSchema({ description }: { description: string }) {
  return (
    <JsonLd
      data={{
        '@context': 'https://schema.org',
        '@type': 'SoftwareApplication',
        name: 'Olenro',
        applicationCategory: 'DeveloperApplication',
        operatingSystem: 'Windows, macOS, Linux',
        url: BASE,
        description,
        license: 'https://opensource.org/licenses/MIT',
        downloadUrl: `${BASE}/download`,
        softwareVersion: 'latest',
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
        },
        author: {
          '@type': 'Organization',
          name: 'Olenro',
          url: BASE,
        },
      }}
    />
  );
}

/** FAQPage schema — feed the same Q/A pairs that drive the landing FAQ. */
export function FaqSchema({ items }: { items: { q: string; a: string }[] }) {
  return (
    <JsonLd
      data={{
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: items.map((it) => ({
          '@type': 'Question',
          name: it.q,
          acceptedAnswer: { '@type': 'Answer', text: it.a },
        })),
      }}
    />
  );
}

/**
 * BreadcrumbList for docs pages. `crumbs` is ordered: site root → docs root →
 * intermediate folders → current page.
 */
export function BreadcrumbSchema({ crumbs }: { crumbs: { name: string; url: string }[] }) {
  return (
    <JsonLd
      data={{
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: crumbs.map((c, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          name: c.name,
          item: c.url,
        })),
      }}
    />
  );
}
