import type { NextConfig } from 'next';
import path from 'node:path';
const config:NextConfig={outputFileTracingRoot:path.resolve(process.cwd(),'../..'),transpilePackages:['@lab/ui','@lab/registry','@lab/tool-engine','@lab/themes','@lab/ai']};
export default config;
