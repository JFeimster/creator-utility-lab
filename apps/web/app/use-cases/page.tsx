import { pageShell, ResourceCards, productIntents } from '../resource-cards';
export const metadata = { title: 'Use cases · Creator Utility Lab' };
export default function UseCasesPage() { return pageShell('DISCOVER BY INTENT', 'Start with what you need to do.', 'Choose a practical objective and use the existing tools designed for that job.', <div className="use-case-groups">{productIntents.map(item=><section key={item.id}><h2>{item.label}</h2><ResourceCards ids={item.productIds}/></section>)}</div>); }
