import './globals.css';
import { Header } from '@lab/ui';
export const metadata={metadataBase:new URL(process.env.NEXT_PUBLIC_STRANGE_TOOLS_URL||'http://localhost:3002'),title:'Strange Little Tools — Creator Utility Lab',description:'Irreverent little diagnostics for ideas, websites, software, and side hustles.',openGraph:{title:'Strange Little Tools',images:['/social-card.svg']}};
export default function Layout({children}:{children:React.ReactNode}){return <html lang="en"><body className="strange"><Header active="strange"/>{children}<footer><a href={process.env.NEXT_PUBLIC_LAB_URL||'http://localhost:3000'}>Lab</a><a href="/privacy">Privacy</a><span>Strange Little Tools · local rules, no connected providers</span></footer></body></html>}
