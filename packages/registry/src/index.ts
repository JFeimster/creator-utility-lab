import source from '../../../data/product-registry.json';
export { getProductSeoDescription } from './seo';
export { toolDescriptions } from './display';
export type Product = (typeof source.entries)[number];
export const products: Product[] = source.entries;
export const creatorProducts = products.filter(p => p.collectionId === 'creator-economy-products');
export const strangeProducts = products.filter(p => p.collectionId === 'strange-little-tools');
export function getProduct(id: string) { return products.find(p => p.id === id); }
export const embeddableProductIds = ['creator-sponsorship-rate-calculator', 'membership-churn-predictor', 'side-hustle-reality-checker', 'website-roast-machine', 'is-this-saas-worth-paying-for'] as const;
export const productIntents = [
  { id: 'make-money', label: 'Make money', productIds: ['fan-revenue-intelligence','creator-sponsorship-rate-calculator','digital-product-launch-planner','creator-content-offer-planner','side-hustle-reality-checker'] },
  { id: 'test-an-idea', label: 'Test an idea', productIds: ['terrible-business-idea-detector','startup-graveyard-analyzer','website-roast-machine'] },
  { id: 'build-something', label: 'Build something', productIds: ['creator-portfolio-builder','digital-product-launch-planner','creator-content-offer-planner'] },
  { id: 'save-time', label: 'Save time', productIds: ['creator-agency-os','corporate-bs-translator','is-this-saas-worth-paying-for'] },
  { id: 'understand-my-audience', label: 'Understand my audience', productIds: ['fan-revenue-intelligence','membership-churn-predictor'] },
  { id: 'improve-my-website', label: 'Improve my website', productIds: ['website-roast-machine','creator-portfolio-builder'] },
] as const;
