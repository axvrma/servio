import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const raw = env.VITE_SITE_URL || env.URL || '';
  let origin = '';
  if (raw) {
    const url = new URL(raw);
    if (url.protocol !== 'https:' && !(mode !== 'production' && url.hostname === 'localhost'))
      throw new Error('VITE_SITE_URL must be an HTTPS URL');
    origin = url.origin;
  }
  return {
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'servio-static-metadata',
        transformIndexHtml(html) {
          if (!origin) return html;
          return html
            .replaceAll('content="/og-image.png"', `content="${origin}/og-image.png"`)
            .replace(
              '</head>',
              `<link rel="canonical" href="${origin}/" /><meta property="og:url" content="${origin}/" /></head>`,
            );
        },
        generateBundle() {
          this.emitFile({
            type: 'asset',
            fileName: 'robots.txt',
            source: `User-agent: *\nAllow: /\n${origin ? `Sitemap: ${origin}/sitemap.xml\n` : '# Set VITE_SITE_URL to include a production sitemap.\n'}`,
          });
          this.emitFile({
            type: 'asset',
            fileName: 'sitemap.xml',
            source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${origin ? `<url><loc>${origin}/</loc></url>` : ''}</urlset>\n`,
          });
        },
      },
    ],
    build: { target: 'es2022' },
    test: { include: ['src/**/*.test.ts'], environment: 'node' },
  };
});
