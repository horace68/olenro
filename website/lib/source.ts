import { docs } from '@/.source/server';
import { loader } from 'fumadocs-core/source';
import { i18n } from '@/lib/i18n';

// Fumadocs page source built from the synced user-manual content.
export const source = loader({
  baseUrl: '/docs',
  i18n: i18n,
  source: docs.toFumadocsSource(),
});
