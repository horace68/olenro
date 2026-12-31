import './global.css';
import type { ReactNode } from 'react';
import type { Metadata } from 'next';
import { OrganizationSchema } from '@/components/json-ld';
import { GA_MEASUREMENT_ID } from '@/lib/analytics';
import { SITE_URL, withBasePath } from '@/lib/site-config';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Olenro — One App for Every AI Coding CLI',
    template: '%s · Olenro',
  },
  description:
    'Olenro is a desktop app that unifies provider switching, MCP & Skills, proxy failover and cost tracking for Claude Code, Codex, Gemini CLI, OpenCode, OpenClaw and more.',
  applicationName: 'Olenro',
  icons: { icon: withBasePath('/olenro-logo.svg') },
  openGraph: {
    type: 'website',
    siteName: 'Olenro',
    url: SITE_URL,
    title: 'Olenro — One App for Every AI Coding CLI',
    description:
      'Manage provider switching, MCP & Skills, proxy failover and cost tracking for your AI coding CLI tools.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Olenro — One App for Every AI Coding CLI',
    description:
      'Manage provider switching, MCP & Skills, proxy failover and cost tracking for your AI coding CLI tools.',
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* GA4 base loader — written as raw <script> tags (not next/script)
            because output: 'export' doesn't emit the external gtag.js URL
            through the next/script pipeline. The async loader runs in the
            background; events that fire before it loads are queued on
            window.dataLayer by our helper, so they still reach GA4. */}
        <script
          async
          src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
        />
        <script
          // The init block must run before gtag('event', ...) calls. Keeping
          // it inline (not async) guarantees window.gtag exists for any
            // synchronous event we fire from the same page.
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', '${GA_MEASUREMENT_ID}');
            `,
          }}
        />
      </head>
      <body className="flex min-h-screen flex-col">
        <OrganizationSchema />
        {children}
      </body>
    </html>
  );
}
