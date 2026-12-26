import type { NextConfig } from 'next';

const config: NextConfig = {
  // Tests build with fake Datadog settings, so they must not overwrite the normal build.
  distDir: process.env.NEXT_DIST_DIR ?? '.next',
};

export default config;
