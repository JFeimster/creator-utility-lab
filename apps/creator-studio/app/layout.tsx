import './globals.css';
import { Header } from '@lab/ui';
export const metadata={metadataBase:new URL(process.env.NEXT_PUBLIC_CREATOR_STUDIO_URL||'http://localhost:3001'),title:'Creator Studio — Creator Utility Lab',description:'Creator business planning, pricing, audience economics, and operations tools.',openGraph:{title:'Creator Studio',images:['/social-card.svg']}};
export default function Layout({children}:{children:React.ReactNode}){return <html lang="en"><body className="creator"><Header active="creator"/>{children}<footer><a href={process.env.NEXT_PUBLIC_LAB_URL||'http://localhost:3000'}>Lab</a><a href="/privacy">Privacy</a><span>Creator Studio · local scenarios, no connected providers</span></footer></body></html>}
