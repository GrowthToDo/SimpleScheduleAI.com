import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

import { defineConfig } from 'astro/config';

import sitemap from '@astrojs/sitemap';
import mdx from '@astrojs/mdx';
import svelte from '@astrojs/svelte';
import partytown from '@astrojs/partytown';
import icon from 'astro-icon';
import compress from 'astro-compress';
import type { AstroIntegration } from 'astro';
import astrowind from './vendor/integration';

import { unified } from '@astrojs/markdown-remark';

import { readingTimeRemarkPlugin, responsiveTablesRehypePlugin, lazyImagesRehypePlugin } from './src/utils/frontmatter';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Sitemap <lastmod> for posts and Newsroom articles: the frontmatter updateDate, else publishDate.
const contentLastmod = new Map<string, string>();
for (const [dir, prefix] of [
  ['src/data/post', '/blog/'],
  ['src/data/article', '/articles/'],
]) {
  for (const file of fs.readdirSync(path.join(__dirname, dir))) {
    if (!/\.mdx?$/.test(file)) continue;
    const frontmatter = fs.readFileSync(path.join(__dirname, dir, file), 'utf8').split('---')[1] ?? '';
    const date = (frontmatter.match(/^updateDate:\s*(\S+)/m) ?? frontmatter.match(/^publishDate:\s*(\S+)/m))?.[1];
    if (date) contentLastmod.set(prefix + file.replace(/\.mdx?$/, ''), new Date(date).toISOString());
  }
}

const hasExternalScripts = true;
const whenExternalScripts = (items: (() => AstroIntegration) | (() => AstroIntegration)[] = []) =>
  hasExternalScripts ? (Array.isArray(items) ? items.map((item) => item()) : [items()]) : [];

export default defineConfig({
  site: 'https://simplescheduleai.com',
  output: 'static',

  // Founder feedback 2026-07-07 item 5: pages should feel preloaded on click.
  // 'viewport' fetches a page as soon as its link scrolls into view.
  prefetch: {
    prefetchAll: true,
    defaultStrategy: 'viewport',
  },

  build: {
    inlineStylesheets: 'always',
  },

  // Astro 7 defaults to 'jsx', which drops whitespace between inline elements
  // (<a>x</a> <em>y</em> would render as "xy"). Keep the v5/v6 behaviour.
  compressHTML: true,

  integrations: [
    sitemap({
      filter: (page) =>
        !page.includes('/tag/') &&
        !page.includes('/category/') &&
        // Paginated blog-list pages (/blog/2, /blog/3, ...) carry a noindex:
        // src/pages/[...blog]/[...page].astro sets `index: ... && currentPage === 1`.
        // Listing a noindexed URL in the sitemap is a contradictory signal and wastes
        // crawl budget, which matters on a domain Google is already rationing.
        // GSC confirmed /blog/2, /blog/3 and /blog/4 as "Excluded by noindex tag"
        // while still submitted, and /blog/5 as unknown to Google (2026-08-18).
        // Matches ONLY a trailing all-digits segment, so real post slugs are untouched.
        !/\/blog\/\d+\/?$/.test(page) &&
        !page.includes('/ask') &&
        // Unlisted product-positioning page (noindex); remove this line together
        // with the robots noindex in product.astro when the founder flips the
        // positioning experiment live (see docs/seo/positioning-registry.md runbook).
        !page.includes('/product') &&
        // Retired pillar (301s to /nurse-scheduling-software) and internal decks
        !page.includes('/healthcare-staff-scheduling') &&
        !page.includes('/slide') &&
        // Unlisted investor evidence page (noindex in proof-of-work.astro)
        !page.includes('/proof-of-work') &&
        // Dormant programmatic SEO surface: never list /alternatives/ pages
        // until an entry is flipped live per the switch-on contract.
        !page.includes('/alternatives/') &&
        // Private directory of all unlisted pages (noindex in unlisted.astro)
        !page.includes('/unlisted'),
      serialize(item) {
        const lastmod = contentLastmod.get(new URL(item.url).pathname.replace(/\/$/, ''));
        return lastmod ? { ...item, lastmod } : item;
      },
    }),
    mdx(),
    svelte(),
    icon({
      include: {
        tabler: ['*'],
        'flat-color-icons': [
          'template',
          'gallery',
          'approval',
          'document',
          'advertising',
          'currency-exchange',
          'voice-presentation',
          'business-contact',
          'database',
        ],
      },
    }),

    ...whenExternalScripts(() =>
      partytown({
        config: { forward: ['dataLayer.push', 'gtag'] },
      })
    ),

    compress({
      CSS: true,
      HTML: {
        'html-minifier-terser': {
          removeAttributeQuotes: false,
        },
      },
      Image: false,
      JavaScript: true,
      SVG: false,
      Logger: 1,
    }),

    astrowind({
      config: './src/config.yaml',
    }),
  ],

  image: {
    domains: ['cdn.pixabay.com'],
  },

  markdown: {
    // Astro 7 defaults to the Satteri pipeline; keep remark/rehype so the
    // reading-time and table/lazy-image plugins keep running unchanged.
    processor: unified({
      remarkPlugins: [readingTimeRemarkPlugin],
      rehypePlugins: [responsiveTablesRehypePlugin, lazyImagesRehypePlugin],
    }),
  },

  vite: {
    resolve: {
      alias: {
        '~': path.resolve(__dirname, './src'),
      },
    },
  },
});
