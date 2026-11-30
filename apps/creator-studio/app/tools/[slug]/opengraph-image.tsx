import { ImageResponse } from 'next/og';
import { getProduct } from '@lab/registry';
export const runtime = 'edge';
export const alt = 'Creator Studio product card';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params; const product = getProduct(slug);
  return new ImageResponse(<div style={{ width: '100%', height: '100%', padding: 58, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', background: '#101014', color: '#f8f7fa', border: '18px solid #b56bff', fontFamily: 'Arial' }}><div style={{ display: 'flex', fontSize: 24, fontWeight: 800, letterSpacing: 3 }}>CREATOR STUDIO　/　LOCAL TOOL</div><div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}><div style={{ display: 'flex', width: 1000, fontSize: 68, lineHeight: 1.02, fontWeight: 900, letterSpacing: -3 }}>{product?.title ?? 'Creator Studio'}</div><div style={{ display: 'flex', maxWidth: 980, fontSize: 27, lineHeight: 1.3, color: '#c6bdce' }}>{product?.description.split(' — ')[0] ?? 'Build the business behind your work.'}</div></div><div style={{ display: 'flex', alignItems: 'center', gap: 16, color: '#f8f7fa', fontSize: 20, fontWeight: 800 }}><span style={{ display: 'flex', width: 24, height: 24, background: '#ff467e' }} />AFTER DARK INTELLIGENCE · INPUTS STAY IN YOUR BROWSER</div></div>, size);
}
