import source from '../../../data/product-registry.json';
export { getProductSeoDescription } from './seo';
export { toolDescriptions } from './display';
export type Product = (typeof source.entries)[number];
export const products: Product[] = source.entries;
export const creatorProducts = products.filter(p => p.collectionId === 'creator-economy-products');
export const strangeProducts = products.filter(p => p.collectionId === 'strange-little-tools');
export function getProduct(id: string) { return products.find(p => p.id === id); }
