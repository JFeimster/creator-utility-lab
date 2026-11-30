'use client';
import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { ProductArtwork } from '@lab/ui';
type EmbedTool = { id: string; title: string; description: string; url: string; attribution: string };
export function EmbedDirectory({ tools }: { tools: EmbedTool[] }) {
  const [copied, setCopied] = useState('');
  async function copy(tool: EmbedTool) {
    const snippet = `<iframe src="${tool.url}" title="${tool.title} — Creator Utility Lab" loading="lazy" style="width:100%;min-height:720px;border:0" referrerpolicy="strict-origin-when-cross-origin" allow="clipboard-write"></iframe>\n<p>Tool provided by <a href="${tool.attribution}">${tool.title} · Creator Utility Lab</a>.</p>`;
    try { await navigator.clipboard.writeText(snippet); setCopied(tool.id); window.setTimeout(() => setCopied(''), 2200); }
    catch { setCopied(''); }
  }
  return <div className="embed-directory">{tools.map(tool => <article className="embed-directory-card" key={tool.id}><ProductArtwork id={tool.id}/><div><span className="eyebrow">SUPPORTED IFRAME EMBED</span><h2>{tool.title}</h2><p>{tool.description}</p><details><summary>Preview and implementation</summary><div className="embed-preview"><iframe src={tool.url} title={`${tool.title} preview`} loading="lazy"/></div><p>Responsive iframe. Keep the linked Creator Utility Lab attribution. Inputs run in each visitor’s own browser.</p><textarea aria-label={`${tool.title} embed code`} readOnly rows={4} value={`<iframe src="${tool.url}" title="${tool.title} — Creator Utility Lab" loading="lazy" style="width:100%;min-height:720px;border:0" referrerpolicy="strict-origin-when-cross-origin" allow="clipboard-write"></iframe>\n<p>Tool provided by <a href="${tool.attribution}">${tool.title} · Creator Utility Lab</a>.</p>`}/><button type="button" onClick={() => void copy(tool)}>{copied === tool.id ? <Check size={15}/> : <Copy size={15}/>} {copied === tool.id ? 'Embed code copied' : 'Copy embed code'}</button></details></div></article>)}</div>;
}
