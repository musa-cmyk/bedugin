import { defineConfig } from 'astro/config';
import isiSw from './scripts/isi-sw.mjs';
import situs from './src/situs.mjs';

export default defineConfig({ site: situs.asal, base: situs.dasar, trailingSlash: 'always', output: 'static', integrations: [isiSw()], devToolbar: { enabled: false } });
