import type { MetadataRoute } from 'next';
export default function robots(): MetadataRoute.Robots { const base = process.env.NEXT_PUBLIC_LAB_URL || 'http://localhost:3000'; return { rules: { userAgent: '*', allow: '/' }, sitemap: `${base}/sitemap.xml`, host: base }; }
