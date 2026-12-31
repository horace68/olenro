import fs from 'node:fs';
import path from 'node:path';
import type { Metadata } from 'next';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import type { Components } from 'react-markdown';
import { getDict } from '@/lib/content';
import { i18n } from '@/lib/i18n';
import { pageMetadata } from '@/lib/seo';
import { GITHUB_URL } from '@/lib/github';
import { IconArrowRight } from '@/components/icons';

export function generateStaticParams() {
  return i18n.languages.map((lang) => ({ lang }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  return pageMetadata(lang, 'changelog');
}

function readChangelog(): string {
  const file = path.join(process.cwd(), 'content/CHANGELOG.md');
  if (!fs.existsSync(file)) return '';
  return fs.readFileSync(file, 'utf8');
}

const mdComponents: Components = {
  h1: ({ node, ...p }) => <h1 className="mt-10 text-2xl font-bold tracking-tight" {...p} />,
  h2: ({ node, ...p }) => (
    <h2
      className="mt-10 border-b border-fd-border pb-2 text-xl font-semibold"
      {...p}
    />
  ),
  h3: ({ node, ...p }) => <h3 className="mt-6 text-lg font-semibold" {...p} />,
  p: ({ node, ...p }) => <p className="mt-4 leading-relaxed text-fd-muted-foreground" {...p} />,
  ul: ({ node, ...p }) => <ul className="mt-4 list-disc space-y-1.5 pl-6 text-fd-muted-foreground" {...p} />,
  ol: ({ node, ...p }) => <ol className="mt-4 list-decimal space-y-1.5 pl-6 text-fd-muted-foreground" {...p} />,
  li: ({ node, ...p }) => <li className="leading-relaxed" {...p} />,
  a: ({ node, ...p }) => <a className="text-brand-cyan hover:underline" {...p} />,
  code: ({ node, ...p }) => (
    <code
      className="rounded bg-fd-card px-1.5 py-0.5 font-mono text-sm text-fd-foreground"
      {...p}
    />
  ),
  pre: ({ node, ...p }) => (
    <pre
      className="mt-4 overflow-x-auto rounded-lg border border-fd-border bg-fd-card p-4 text-sm"
      {...p}
    />
  ),
  hr: () => <hr className="my-8 border-fd-border" />,
  strong: ({ node, ...p }) => <strong className="font-semibold text-fd-foreground" {...p} />,
};

export default async function ChangelogPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const dict = getDict(lang);
  const content = readChangelog();

  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-16">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          {dict.changelog.title}
        </h1>
        <p className="mt-3 text-fd-muted-foreground">{dict.changelog.subtitle}</p>
        <a
          href={`${GITHUB_URL}/blob/main/CHANGELOG.md`}
          target="_blank"
          rel="noreferrer"
          className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-brand-cyan hover:underline"
        >
          {dict.changelog.viewOnGithub}
          <IconArrowRight className="size-4" />
        </a>
      </div>

      {content ? (
        <Markdown remarkPlugins={[remarkGfm]} components={mdComponents}>
          {content}
        </Markdown>
      ) : (
        <p className="text-fd-muted-foreground">—</p>
      )}
    </main>
  );
}
