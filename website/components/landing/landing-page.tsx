import fs from 'node:fs';
import path from 'node:path';
import { getDict } from '@/lib/content';
import { getLanding } from '@/lib/landing';
import { fetchStars } from '@/lib/github';
import { withBasePath } from '@/lib/site-config';
import { FaqSchema, SoftwareApplicationSchema } from '@/components/json-ld';
import { Hero } from '@/components/landing/hero';
import { TrustedBy } from '@/components/landing/trusted-by';
import { FeatureCards } from '@/components/landing/feature-cards';
import { ToolTabs } from '@/components/landing/tool-tabs';
import { AltFeatures } from '@/components/landing/alt-features';
import { DashboardBand } from '@/components/landing/dashboard-band';
import { IntegrationsOrbit } from '@/components/landing/integrations-orbit';
import { ValueCards } from '@/components/landing/value-cards';
import { Steps } from '@/components/landing/steps';
import { Faq } from '@/components/landing/faq';
import { FinalCta } from '@/components/landing/final-cta';

/** A partner logo file with a human-readable name for `alt` / image search. */
export interface Partner {
  src: string;
  name: string;
}

/**
 * `<link rel="preload" as="image">` markup for the LCP screenshot. We can't
 * preload a `<picture>` source with a single `href`, so we emit a single
 * preload that mirrors the AVIF `srcset`/`sizes` we already render. Browsers
 * that don't understand AVIF ignore it and fall back to the WebP/PNG path.
 */
function HeroImagePreload({ shotLang }: { shotLang: string }) {
  const widths = [480, 768, 1280, 1920];
  const srcset = widths
    .map((w) => `${withBasePath(`/screenshots/main-${shotLang}-${w}.avif`)} ${w}w`)
    .join(', ');
  return (
    <link
      rel="preload"
      as="image"
      type="image/avif"
      imageSrcSet={srcset}
      imageSizes="(min-width: 1024px) 960px, 100vw"
      fetchPriority="high"
    />
  );
}

/**
 * Derive a brand label from a partner filename: strip extension, trailing
 * locale suffix (`-en`, `_zh`), normalize separators, then title-case so
 * `silicon_zh.jpg` → "Silicon" and `dmx-en.jpg` → "Dmx". Good enough for
 * accessibility + image search; the file naming is the source of truth.
 */
function partnerNameFromFile(file: string): string {
  const base = file
    .replace(/\.[^.]+$/, '')
    .replace(/[-_](en|zh|ja|de)$/i, '');
  return base
    .replace(/[-_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

/** Read partner logos at build time, de-duplicated by base name. */
function getPartnerLogos(): Partner[] {
  const dir = path.join(process.cwd(), 'public/partners');
  if (!fs.existsSync(dir)) return [];
  const seen = new Set<string>();
  const files: Partner[] = [];
  for (const file of fs.readdirSync(dir).sort()) {
    if (!/\.(png|jpe?g|svg|webp)$/i.test(file)) continue;
    if (/banner/i.test(file)) continue;
    const base = file.replace(/\.[^.]+$/, '');
    if (seen.has(base)) continue;
    seen.add(base);
    files.push({ src: `/partners/${file}`, name: partnerNameFromFile(file) });
  }
  return files;
}

/** The full marketing landing page, shared by the root (`/`) and `/[lang]`. */
export async function LandingPage({ lang }: { lang: string }) {
  const dict = getDict(lang);
  const landing = getLanding(lang);
  const shotLang = ['en', 'zh', 'ja'].includes(lang) ? lang : 'en';
  const partners = getPartnerLogos();
  const stars = await fetchStars();
  const mainShot = `/screenshots/main-${shotLang}.png`;
  const addShot = `/screenshots/add-${shotLang}.png`;
  const usageShot = `/screenshots/uage-${shotLang}.png`;
  const settingsShot = `/screenshots/settings-${shotLang}.png`;
  const proxyShot = `/screenshots/proxy-${shotLang}.png`;
  const modelEditShot = `/screenshots/model-edit-${shotLang}.png`;

  // Per-row screenshots for AltFeatures.
  const altFeaturesShots = {
    0: { shot: settingsShot, width: 2570, height: 1392 },
    1: { shot: modelEditShot, width: 2366, height: 1388 },
    2: { shot: proxyShot, width: 2376, height: 1318 },
  };

  return (
    <main className="flex flex-1 flex-col">
      <HeroImagePreload shotLang={shotLang} />
      <SoftwareApplicationSchema description={dict.hero.subtitle} />
      <FaqSchema items={landing.faq.items} />
      <Hero dict={dict} lang={lang} mainShot={mainShot} addShot={addShot} />
      <TrustedBy dict={landing.trustedBy} partners={partners} stars={stars} />
      <FeatureCards dict={dict} />
      <ToolTabs dict={landing.tools} mainShot={mainShot} />
      <AltFeatures dict={landing.altFeatures} shots={altFeaturesShots} />
      <DashboardBand dict={landing.dashboard} lang={lang} shot={usageShot} />
      <IntegrationsOrbit dict={landing.integrate} partners={partners} lang={lang} />
      <ValueCards dict={landing.valueCards} />
      <Steps dict={landing.steps} />
      <Faq dict={landing.faq} />
      <FinalCta dict={dict} lang={lang} />
    </main>
  );
}
