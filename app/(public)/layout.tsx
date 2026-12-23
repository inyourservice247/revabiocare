import Link from 'next/link';import MobileNav from './mobile-nav';import{absoluteUrl,SITE_NAME}from'@/lib/site';
const links=[['Home','/'],['About','/about'],['Products','/products'],['Services','/services'],['Quality & Compliance','/quality-compliance'],['Contact','/contact']];
const structuredData=[{'@context':'https://schema.org','@type':'Organization',name:SITE_NAME,url:absoluteUrl('/'),email:'mail@revabiocare.com',telephone:'+91 86551 49141'},{'@context':'https://schema.org','@type':'WebSite',name:SITE_NAME,url:absoluteUrl('/')}];
export default function PublicLayout({children}:{children:React.ReactNode}){return <><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(structuredData).replace(/</g,'\\u003c')}}/><header className="header"><div className="shell bar"><Link href="/" className="brand" aria-label="Reva Biocare home"><span className="reva-mark" aria-hidden="true" /></Link><MobileNav links={links.slice(0,5)}/></div></header>{children}<footer className="footer"><div className="shell"><div><strong>REVA BIOCARE</strong><style>{`
.footer .reach{display:grid;margin-top:12px;font-style:normal;letter-spacing:0}
.footer .reach>*{display:grid;grid-template-columns:20px 76px auto;align-items:center;gap:9px;min-height:42px;padding:0;color:var(--white);font-size:14px}
.footer .reach svg,.footer .reach span,.footer .reach a:hover{color:#d6bc85}
.footer .reach a:hover{text-decoration:underline;text-underline-offset:4px}
@media(max-width:420px){.footer .reach>*{font-size:13px;gap:5px;grid-template-columns:19px 67px auto}}
`}</style>
<address className="reach">
<a href="mailto:mail@revabiocare.com"><svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M2 5h20v14H2zM2 6l10 8L22 6"/></svg><span>Email</span>mail@revabiocare.com</a>
<a href="https://wa.me/918655149141" target="_blank" rel="noopener noreferrer"><svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M3.7 17.4A10 10 0 1 1 7 20.6L2 22zM8 7l2 3-1 1q1 3 4 4l1-1 3 1.5q-.6 3-4 1.6Q7 14 6.9 9Q7 7 8 7Z"/></svg><span>WhatsApp</span>+91 86551 49141</a>
<div><svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M6 3h3l1.5 5L8 10q2 4 6 6l2-2.5 5 1.5v3q0 3-3 3Q5 19 3 6q0-3 3-3Z"/></svg><span>Landline</span>xxxxx</div>
</address></div><nav>{links.map(([n,h])=><Link key={h} href={h}>{n}</Link>)}<Link href="/privacy">Privacy</Link></nav></div></footer></>}
