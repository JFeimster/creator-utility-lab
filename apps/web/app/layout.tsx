import './globals.css';
import { Header } from '@lab/ui';
export const metadata={metadataBase:new URL(process.env.NEXT_PUBLIC_LAB_URL||'http://localhost:3000'),title:'Creator Utility Lab — Small tools for specific questions',description:'Fifteen practical experiments for creators, operators, and people with one specific question.',openGraph:{title:'Creator Utility Lab',description:'Small tools for the work you actually do.',images:['/social-card.svg']}};
export default function Layout({children}:{children:React.ReactNode}){return <html lang="en"><body className="lab"><Header active="lab"/>{children}<footer><a href="/about">About</a><a href="/privacy">Privacy</a><a href="/terms">Terms</a><span>Creator Utility Lab · local calculations, no connected providers</span></footer></body></html>}
