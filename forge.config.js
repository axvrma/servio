const { execFileSync } = require('node:child_process');
const path = require('node:path');
const { FusesPlugin } = require('@electron-forge/plugin-fuses');
const { FuseV1Options, FuseVersion } = require('@electron/fuses');

module.exports = {
  packagerConfig: {
    asar: true,
    // The marketing site and development artifacts are not desktop runtime assets.
    ignore: [
      // Renderer dependencies are bundled by Webpack; main/preload use only built-ins.
      // verify-package.mjs checks this assumption against the packaged sources.
      /^\/node_modules(?:\/|$)/,
      /^\/(?:out|website|test|docs|scripts|desktop-playwright-report|desktop-test-results)(?:\/|$)/,
      /^\/dist\/(?!renderer\.bundle\.js(?:\.LICENSE\.txt)?$)/,
      /^\/(?:\.env(?:\..*)?|playwright\..*|webpack\.config\.js|forge\.config\.js)$/,
    ],
    name: 'Servio',
    executableName: 'servio',
    icon: './assets/icon',
    appBundleId: 'com.abhishekverma.servio',
    appCategoryType: 'public.app-category.developer-tools',
    darwinDarkModeSupport: true,
  },
  rebuildConfig: {},
  hooks: {
    // Packaging edits Info.plist after Electron is signed, which macOS reports as a
    // damaged app. Seal the finished bundle again with an ad-hoc signature.
    postPackage: async (_config, { platform, outputPaths }) => {
      if (platform !== 'darwin' || process.platform !== 'darwin') return;
      for (const outputPath of outputPaths) {
        execFileSync(
          'codesign',
          ['--force', '--deep', '--sign', '-', path.join(outputPath, 'Servio.app')],
          { stdio: 'inherit' },
        );
      }
    },
  },
  makers: [
    {
      name: '@electron-forge/maker-squirrel',
      config: {
        name: 'Servio',
        setupIcon: './assets/icon.ico',
      },
    },
    {
      name: '@electron-forge/maker-dmg',
      config: {
        name: 'Servio',
        icon: './assets/icon.icns',
        format: 'ULFO',
        overwrite: true,
      },
    },
    {
      name: '@electron-forge/maker-zip',
      platforms: ['darwin', 'linux'],
    },
    {
      name: '@electron-forge/maker-deb',
      config: {
        options: {
          name: 'servio',
          productName: 'Servio',
          genericName: 'Process Manager',
          description: 'A desktop app for managing and monitoring server processes',
          categories: ['Development', 'Utility'],
          icon: './assets/icon.png',
          maintainer: 'Abhishek Verma',
        },
      },
    },
    {
      name: '@electron-forge/maker-rpm',
      config: {
        options: {
          name: 'servio',
          productName: 'Servio',
          genericName: 'Process Manager',
          description: 'A desktop app for managing and monitoring server processes',
          categories: ['Development', 'Utility'],
          icon: './assets/icon.png',
        },
      },
    },
  ],
  plugins: [
    {
      name: '@electron-forge/plugin-auto-unpack-natives',
      config: {},
    },
    new FusesPlugin({
      version: FuseVersion.V1,
      [FuseV1Options.RunAsNode]: false,
      [FuseV1Options.EnableCookieEncryption]: true,
      [FuseV1Options.EnableNodeOptionsEnvironmentVariable]: false,
      [FuseV1Options.EnableNodeCliInspectArguments]: false,
      [FuseV1Options.EnableEmbeddedAsarIntegrityValidation]: true,
      [FuseV1Options.OnlyLoadAppFromAsar]: true,
    }),
  ],
};
