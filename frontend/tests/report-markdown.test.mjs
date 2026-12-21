import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';

test('report tables preserve generated line breaks without enabling raw HTML', async (t) => {
  const server = await createServer({
    root: fileURLToPath(new URL('../', import.meta.url)),
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  });
  t.after(() => server.close());
  const { default: ReportMarkdown } = await server.ssrLoadModule('/src/components/ReportMarkdown.tsx');
  const source = [
    '| Operation |',
    '| --- |',
    '| first<br>second<br>third |',
    '| `<br>` |',
    '| before<br class="extra"><b>after</b> |',
    '',
    'outside<br>the table',
  ].join('\n');
  const html = renderToStaticMarkup(createElement(ReportMarkdown, { source }));
  assert.match(html, /first<br\/>second<br\/>third/);
  assert.match(html, /<code>&lt;br&gt;<\/code>/);
  assert.match(html, /beforeafter/);
  assert.match(html, /outsidethe table/);
});
