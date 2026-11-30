import { getProduct, products } from '@lab/registry';
import { Tool } from '@lab/ui';
import { notFound } from 'next/navigation';
export function generateStaticParams(){return products.map(p=>({slug:p.id}));}
export default async function Page({params}:{params:Promise<{slug:string}>}){const {slug}=await params;const p=getProduct(slug);if(!p)notFound();return <main className="tool-page"><a className="back" href="/">← Back to catalog</a><Tool p={p}/></main>}
