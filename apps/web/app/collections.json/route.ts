import { NextResponse } from 'next/server';
import { products } from '@lab/registry';
export function GET() { const collections = [...new Set(products.map(product => product.collectionId))].map(id => ({ id, title: id === 'creator-economy-products' ? 'Creator Studio' : 'Strange Little Tools', productIds: products.filter(product => product.collectionId === id).map(product => product.id) })); return NextResponse.json({ schemaVersion: 1, collections }); }
