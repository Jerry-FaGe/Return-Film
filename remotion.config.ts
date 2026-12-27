import { Config } from '@remotion/cli/config';
import { resolve } from 'node:path';

Config.setVideoImageFormat('png');
Config.setCodec('h264');
Config.setPixelFormat('yuv420p');

// Keep the approved editable desktops in docs/ as the single source.
Config.overrideBundlerConfig((config) => ({
  ...config,
  module: {
    ...config.module,
    rules: [
      ...(config.module?.rules ?? []),
      { test: /06-act2-screenshot-fused\.png$/, type: 'asset/inline' },
      {
        test: /[\\/]preview[\\/].+\.html$/,
        use: resolve('scripts/shot-17-loader.cjs'),
      },
    ],
  },
}));
