'use client'
import {useEffect,useState} from 'react'
import {usePathname} from 'next/navigation'
import Alerts from './reminders'
import Icon from './desk-icon'
export default function AdminNav({children}:{children:React.ReactNode}){
 const path=usePathname(),[open,set]=useState(false)
 const [list,setList]=useState(false)
 useEffect(()=>setList(location.search.includes('view=inbox')),[])
 const inbox=path==='/admin' || path.startsWith('/admin/enquiries')
 if(path==='/admin/login'||path==='/admin/follow-ups')return children
 return <div className="rb" onKeyDown={e=>{if(e.key==='Escape')set(false)}}>
 <aside className={open?'open':''}>
 <div className="rbBrand"><img src="/admin-light.svg" alt="Reva Biocare"/></div><div className="k">Workspace</div>
 <nav aria-label="Admin navigation">{[['Dashboard','/admin','grid'],['Enquiries','/admin?view=inbox','mail'],['Follow-ups','/admin/follow-ups','clock'],['Products','/admin/products','box'],['Categories','/admin/categories','tag']].map(([title,url,k])=><a key={title} href={url} className={(k==='grid'?path==='/admin'&&!list:k==='mail'?list||path.startsWith('/admin/enquiries'):path.startsWith(url))?'on':''}><Icon k={k}/>{title}</a>)}</nav>
 <div className="bottom"><a href="/" target="_blank" rel="noopener"><Icon k="web"/>View website</a>
 <button onClick={async()=>{if((await fetch('/api/admin/logout',{method:'POST'})).ok)location.href='/admin/login'}}><Icon k="out"/>Sign out</button></div>
 </aside><div id="shade" onClick={()=>set(false)}/>
 <div className="desk"><header className="rbBar"><button aria-label="Open menu" aria-expanded={open} className="mobile" onClick={()=>set(true)}><Icon k="menu"/></button><div className="phoneLogo"><img src="/admin-logo.svg" alt="Reva Biocare"/></div><div className="k">Administration</div><div style={{marginLeft:'auto'}} id="rb-alerts"/><span className="avatar">RB</span><b className="user">Admin</b></header><Alerts/>
 {inbox?children:<div className="admin-original">{children}</div>}</div></div>
}
