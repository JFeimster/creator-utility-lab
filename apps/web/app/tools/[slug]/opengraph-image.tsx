import { ImageResponse } from 'next/og';
import { getProduct } from '@lab/registry';
export const runtime = 'edge';
export const alt = 'Creator Utility Lab product card';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params; const product = getProduct(slug);
  return new ImageResponse(<div style={{ width: '100%', height: '100%', padding: 58, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', background: '#f4f1e8', color: '#151515', border: '18px solid #151515', fontFamily: 'Arial' }}><div style={{ display: 'flex', fontSize: 24, fontWeight: 800, letterSpacing: 3 }}>CREATOR UTILITY LAB　/　LOCAL TOOL</div><div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}><div style={{ display: 'flex', width: 1000, fontSize: 68, lineHeight: 1.02, fontWeight: 900, letterSpacing: -3 }}>{product?.title ?? 'Creator Utility Lab'}</div><div style={{ display: 'flex', maxWidth: 980, fontSize: 27, lineHeight: 1.3, color: '#5f6263' }}>{product?.description.split(' — ')[0] ?? 'Small tools for specific questions.'}</div></div><div style={{ display: 'flex', alignItems: 'center', gap: 16, color: '#151515', fontSize: 20, fontWeight: 800 }}><span style={{ display: 'flex', width: 24, height: 24, background: '#ff6230' }} />INDEPENDENT TOOL LAB · INPUTS STAY IN YOUR BROWSER</div></div>, size);
}
