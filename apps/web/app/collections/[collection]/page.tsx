import { notFound } from 'next/navigation';
import { Catalog } from '@lab/ui';
const allowed = ['creator-economy-products', 'strange-little-tools'];
export default async function CollectionPage({ params }: { params: Promise<{ collection: string }> }) { const { collection } = await params; if (!allowed.includes(collection)) notFound(); return <main className="site-lab"><Catalog collection={collection}/></main>; }
