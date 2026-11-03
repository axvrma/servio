export const REPO = 'https://github.com/axvrma/servio';
// GitHub releases API verified 2026-11-03. Do not infer other platform artifacts.
export const RELEASE = {
  version: '1.0.1',
  page: `${REPO}/releases/tag/v1.0.1`,
  macArm: `${REPO}/releases/download/v1.0.1/Servio-1.0.1-arm64.dmg`,
};
export const INSTALL = `git clone https://github.com/axvrma/servio.git\ncd servio\nnpm install\nnpm start`;
