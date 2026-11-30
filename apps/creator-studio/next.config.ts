import type { NextConfig } from 'next';
import path from 'node:path';
const config:NextConfig={outputFileTracingRoot:path.resolve(process.cwd(),'../..'),transpilePackages:['@lab/ui','@lab/registry','@lab/tool-engine','@lab/themes','@lab/ai'],headers:async()=>[{source:'/tools/creator-sponsorship-rate-calculator',headers:[{key:'Content-Security-Policy',value:"frame-ancestors 'self' https:"}]},{source:'/tools/membership-churn-predictor',headers:[{key:'Content-Security-Policy',value:"frame-ancestors 'self' https:"}]}]};
export default config;
