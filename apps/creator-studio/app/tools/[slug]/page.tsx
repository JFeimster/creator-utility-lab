import { creatorProducts, getProduct } from '@lab/registry';
import { Tool } from '@lab/ui';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { getProductSeoDescription } from '@lab/registry';
export function generateStaticParams(){return creatorProducts.map(p=>({slug:p.id}));}
export async function generateMetadata({params}:{params:Promise<{slug:string}>}):Promise<Metadata>{const {slug}=await params;const p=getProduct(slug);if(!p||p.collectionId!=='creator-economy-products')return {};const base=process.env.NEXT_PUBLIC_CREATOR_STUDIO_URL||'http://localhost:3001';const canonical=new URL(p.localPath,base);return {title:`${p.title} | Creator Studio`,description:getProductSeoDescription(p.id),alternates:{canonical},openGraph:{type:'website',url:canonical,title:p.title,description:getProductSeoDescription(p.id),images:[{url:new URL(`${p.localPath}/opengraph-image`,base),width:1200,height:630,alt:`${p.title} local utility`}]},twitter:{card:'summary_large_image',title:p.title,description:getProductSeoDescription(p.id),images:[new URL(`${p.localPath}/opengraph-image`,base)]}}}
export default async function Page({params}:{params:Promise<{slug:string}>}){const {slug}=await params;const p=getProduct(slug);if(!p||p.collectionId!=='creator-economy-products')notFound();return <main className="tool-page"><a className="back" href="/">← Back to catalog</a><Tool p={p}/></main>}
