import type { NextConfig } from 'next';
import path from 'node:path';
const config:NextConfig={outputFileTracingRoot:path.resolve(process.cwd(),'../..'),transpilePackages:['@lab/ui','@lab/registry','@lab/tool-engine','@lab/themes','@lab/ai'],headers:async()=>['side-hustle-reality-checker','website-roast-machine','is-this-saas-worth-paying-for'].map(slug=>({source:`/tools/${slug}`,headers:[{key:'Content-Security-Policy',value:"frame-ancestors 'self' https:"}]}))};
export default config;
