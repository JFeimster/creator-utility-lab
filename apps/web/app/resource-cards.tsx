import { ArrowRight } from 'lucide-react';
import { embeddableProductIds, products, toolDescriptions, productIntents } from '@lab/registry';
import { ProductArtwork } from '@lab/ui';

export const appUrl = (product: (typeof products)[number]) => `${product.collectionId === 'creator-economy-products' ? process.env.NEXT_PUBLIC_CREATOR_STUDIO_URL || 'http://localhost:3001' : process.env.NEXT_PUBLIC_STRANGE_TOOLS_URL || 'http://localhost:3002'}${product.localPath}`;
export function ResourceCards({ ids = products.map(product => product.id) }: { ids?: readonly string[] }) {
  return <div className="resource-grid">{products.filter(product => ids.includes(product.id)).map(product => <a className="resource-card" href={appUrl(product)} key={product.id}><ProductArtwork id={product.id}/><span className="eyebrow">{product.category} · {product.collectionId === 'creator-economy-products' ? 'Creator Studio' : 'Strange Little Tools'}</span><h2>{product.title}</h2><p>{toolDescriptions[product.id]}</p><span className="resource-link">Open tool <ArrowRight size={15}/></span></a>)}</div>;
}
export function pageShell(kicker: string, title: string, description: string, children: React.ReactNode) {
  return <main className="resource-page"><span className="eyebrow">{kicker}</span><h1>{title}</h1><p className="resource-lead">{description}</p>{children}</main>;
}
export { embeddableProductIds, products, toolDescriptions, productIntents };
