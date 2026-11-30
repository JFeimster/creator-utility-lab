import { ImageResponse } from 'next/og';
import { getProduct } from '@lab/registry';
export const runtime = 'edge';
export const alt = 'Strange Little Tools product card';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params; const product = getProduct(slug);
  return new ImageResponse(<div style={{ width: '100%', height: '100%', padding: 58, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', background: '#f3ecd8', color: '#161616', border: '18px solid #161616', fontFamily: 'Arial' }}><div style={{ display: 'flex', fontSize: 24, fontWeight: 900, letterSpacing: 3 }}>STRANGE LITTLE TOOLS　/　LOCAL TOOL</div><div style={{ display: 'flex', flexDirection: 'column', gap: 18, transform: 'rotate(-1deg)' }}><div style={{ display: 'flex', width: 1000, fontSize: 68, lineHeight: 1.02, fontWeight: 900, letterSpacing: -3, textShadow: '4px 4px #fbe344' }}>{product?.title ?? 'Strange Little Tools'}</div><div style={{ display: 'flex', maxWidth: 980, fontSize: 27, lineHeight: 1.3, color: '#454239' }}>{product?.description.split(' — ')[0] ?? 'Useful answers. Unusual questions.'}</div></div><div style={{ display: 'flex', alignItems: 'center', gap: 16, color: '#161616', fontSize: 20, fontWeight: 900 }}><span style={{ display: 'flex', width: 24, height: 24, background: '#ff3939' }} />DADA RIOT × NEO-BRUTALIST JESTER · LOCAL RULES</div></div>, size);
}
