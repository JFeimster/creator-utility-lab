import source from '../../../data/source/transferable-design-themes.json';
export const theme = source.themes.find(t => t.id === 'quiet-intelligence-os');
export const palette = { pearl:'#FAFAF9', cloud:'#F2F3F2', white:'#FFFFFF', rule:'#E2E6E6', slate:'#414953', blue:'#647FBA', ink:'#1A2025' } as const;
