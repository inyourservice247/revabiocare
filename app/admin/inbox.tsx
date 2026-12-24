'use client'
import {useEffect,useState,useRef} from 'react'
import {createPortal} from 'react-dom'
import Icon from './desk-icon'
import Controls from './controls'
type Row={id:string;name:string;email:string;phone:string;note:string;product:string;qty:string;state:string;read:boolean;date:string}
const stages=['New','Follow-up','Quoted','Ordered','Closed','Contacted']
const day=(date:string)=>new Date(date).toLocaleDateString('en-GB',{timeZone:'Asia/Kolkata',day:'2-digit',month:'short',year:'numeric'})
const time=(date:string)=>new Date(date).toLocaleTimeString('en-US',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit'})
const key=(s:string)=>s.trim().replace(/\s+/g,' ').toLowerCase()
function Copy({label,value}:{label:string;value:string}){
 const [msg,set]=useState('')
 return <div className="line"><span className="contactValue">{value||'—'}</span>{value&&<button type="button" className="copyBtn" aria-label={'Copy '+label} onClick={async()=>{try{await navigator.clipboard.writeText(value);set('Copied')}catch{set('Select text to copy')}setTimeout(()=>set(''),2200)}}><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 5V3H3v13h2"/></svg><span aria-live="polite">{msg||'Copy'}</span></button>}</div>
}
function Chart({rows}:{rows:Row[]}){
 const [mode,set]=useState('Ordered')
 const map=new Map<string,{label:string;n:number}>()
 let missing=0,total=0
 for(const r of rows){
 if(mode==='Ordered'&&r.state!=='Ordered')continue
 total++
 if(!key(r.product)){missing++;continue}
 const k=key(r.product),entry=map.get(k)||{label:r.product,n:0}
 entry.n++;map.set(k,entry)
 }
 const data=Array.from(map.values()).sort((a,b)=>b.n-a.n||a.label.localeCompare(b.label))
 return <section className="panel chart"><div className="line"><h2>{mode==='Ordered'?'Orders':'Enquiries'} by product</h2><select aria-label="Chart metric" value={mode} onChange={e=>set(e.target.value)}><option value="Ordered">Confirmed orders</option><option value="All">All enquiries</option></select></div>
 <small>{total} {mode==='Ordered'?'marked Ordered':'enquiries'} · {missing} without a product · Based on the current filters</small>
 <div className="bars">{data.map(x=><div className="plot" key={x.label}><span>{x.label}</span><div className="track"><div style={{width:(100*x.n/data[0].n)+'%'}}/></div><strong>{x.n}</strong></div>)}</div>
 {!data.length&&<div className="muted">{total?'Open an enquiry to assign its product.':mode==='Ordered'?'No confirmed orders in this view. Mark an enquiry Ordered once the customer confirms.':'No enquiries in this view.'}</div>}</section>
}
export default function Desk({initial,products,inbox,query}:{initial:Row[];products:string[];inbox:boolean;query:string}){
 const [rows,setRows]=useState(initial),[q,setQ]=useState(query),[filter,setFilter]=useState(''),[days,setDays]=useState(0),[page,setPage]=useState(0)
 const [current,setCurrent]=useState<Row|null>(null),[busy,setBusy]=useState(false),[error,setError]=useState('')
 const [target,setTarget]=useState<HTMLElement|null>(null)
 const dlg=useRef<HTMLDialogElement>(null)
 useEffect(()=>setTarget(document.getElementById('rb-alerts')),[])
 const unread=rows.filter(r=>!r.read)
 const today=Math.floor((Date.now()+19800000)/86400000)
 const results=rows.filter(r=>(!filter||(filter==='Unread'?!r.read:r.state===filter))&&(!days||today-Math.floor((Date.parse(r.date)+19800000)/86400000)<days)&&key([r.name,r.email,r.phone,r.product,r.note].join(' ')).includes(key(q)))
 const pages=Math.max(1,Math.ceil(results.length/8)),index=Math.min(page,pages-1),start=index*8
 function reset(f=''){setQ('');setFilter(f);setDays(0);setPage(0)}
 async function update(r:Row,v:{isRead?:boolean;state?:string;product?:string},close=true){
 setBusy(true);setError('')
 try{
 const res=await fetch('/api/admin/enquiries/'+r.id,{method:'PATCH',headers:{'content-type':'application/json'},body:JSON.stringify(v)})
 if(!res.ok)throw Error()
 setRows(old=>old.map(x=>x.id===r.id?{...x,read:v.isRead??x.read,state:v.state??x.state,product:v.product??x.product}:x))
 if(close)dlg.current?.close()
 }catch{setError('Update failed. Check your connection or sign in again.')}finally{setBusy(false)}
 }
 function open(r:Row|null){
 setError('');setCurrent(r);if(!dlg.current?.open)dlg.current?.showModal()
 if(r&&!r.read)void update(r,{isRead:true},false)
 }
 function download(){
 const safe=(s:string)=>'"'+(/^[\s]*[=+@-]/.test(s)?"'":'')+s.replaceAll('"','""')+'"'
 const csv=[['Customer','Email','Phone','Product','Quantity','Received (IST)','Status','Read','Requirement'],...results.map(r=>[r.name,r.email,r.phone,r.product,r.qty,day(r.date)+' '+time(r.date),r.state,r.read?'Yes':'No',r.note])].map(row=>row.map(safe).join(',')).join('\r\n')
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\uFEFF',csv],{type:'text/csv'}));a.download='Reva-enquiries.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500)
 }
 return <main className="wrap">
 {target&&createPortal(<button aria-label="Unread notifications" className={'bell '+(unread.length?'hot':'')} onClick={()=>open(null)}><Icon k="bell"/></button>,target)}
 <div className="line heading"><div><div className="k">Enquiry management</div><h1>{inbox?'Enquiries':'Dashboard'}</h1></div><button className="outline export" disabled={!results.length} onClick={download}><Icon k="download"/>Export CSV</button></div>
 {!inbox&&<><div className="metrics">{['','Unread','Follow-up','Closed'].map((f,i)=><button key={f} onClick={()=>reset(f)} className={'metric '+(filter===f?'active':'')}><span className="line">{f||'Total enquiries'}<Icon k={['grid','mail','clock','check'][i]}/></span><strong>{!f?rows.length:i===1?unread.length:rows.filter(x=>x.state===f).length}</strong></button>)}</div>
 <Chart rows={results}/></>}
 <section className="panel"><div className="panelhead line"><h2>Enquiry inbox</h2><small>{results.length} results · IST</small></div>
 <div className="tools"><div className="search"><Icon k="search"/><input type="search" placeholder="Search name, product, email or phone" aria-label="Search enquiries" value={q} onChange={e=>{setQ(e.target.value);setPage(0)}}/></div>
 <select aria-label="Status" value={filter} onChange={e=>{setFilter(e.target.value);setPage(0)}}><option value="">All statuses</option>{['Unread',...stages].map(s=><option key={s}>{s}</option>)}</select>
 <select aria-label="Dates" value={days} onChange={e=>{setDays(Number(e.target.value));setPage(0)}}><option value="0">All dates</option><option value="1">Today</option><option value="7">Last 7 days</option><option value="30">Last 30 days</option></select></div>
 <div className="inboxRow labels"><span>Customer</span><span>Requirement</span><span>Received</span><span>Status</span></div>
 {results.slice(start,start+8).map(r=><div key={r.id} className={'inboxRow '+(r.read?'':'unread')}><div className="who"><button className="name" onClick={()=>open(r)}>{r.name}</button><small>{r.email}</small></div><div className="what">{r.product||r.note.slice(0,75)+(r.note.length>75?'…':'')}<small>{r.qty}</small></div><div className="when">{day(r.date)}<small>{time(r.date)}</small></div><div className="state"><span className={'pill s'+stages.indexOf(r.state)}>{r.state}</span></div><button className="arrow" aria-label={'Open '+r.name} onClick={()=>open(r)}><Icon k="right"/></button></div>)}
 {!results.length?<div className="empty">No matching enquiries. <button onClick={()=>reset()}>Clear filters</button></div>:<div className="pager line"><span>{start+1}–{Math.min(results.length,start+8)} of {results.length}</span><div className="line"><button aria-label="Previous page" disabled={!index} onClick={()=>setPage(index-1)}><Icon k="left"/></button>{index+1} / {pages}<button aria-label="Next page" disabled={index+1>=pages} onClick={()=>setPage(index+1)}><Icon k="right"/></button></div></div>}
 </section>
 <dialog ref={dlg} aria-label="Enquiry details" onCancel={e=>{if(busy)e.preventDefault()}}>
 <div className="line"><span className="k">{current?'Enquiry details':'Notifications'}</span><button aria-label="Close" disabled={busy} onClick={()=>dlg.current?.close()}><Icon k="x"/></button></div>
 {current?<form key={current.id} onSubmit={e=>{e.preventDefault();const form=new FormData(e.currentTarget);const product=String(form.get('product')).trim(),state=String(form.get('state'));if(state==='Ordered'&&!product){setError('Enter a product to confirm this order.');return}void update(current,{state,product,isRead:true})}}>
 <h2>{current.name}</h2><Copy label="email" value={current.email}/><Copy label="phone" value={current.phone}/><small>{day(current.date)} · {time(current.date)} IST</small>
 <div className="note">{current.note}</div><a href={"/admin/follow-ups?id="+current.id} style={{display:"block",marginBottom:15,textDecoration:"underline"}}>Manage enquiry &amp; follow-ups →</a>
 <label htmlFor="product">Product for reporting</label><input id="product" name="product" list="names" defaultValue={current.product} maxLength={4000} placeholder="Start typing a product name"/><datalist id="names">{products.map((n,i)=><option key={i} value={n}/>)}</datalist>
 <label style={{marginTop:14}} htmlFor="state">Enquiry status · Ordered and Closed clear reminders</label><select id="state" name="state" defaultValue={current.state}>{stages.map(s=><option key={s}>{s}</option>)}</select>
 <div className="line"><button type="button" className="outline" disabled={busy} onClick={()=>update(current,{isRead:false})}>Mark unread</button><button className="primary" disabled={busy}>{busy?'Saving…':'Save changes'}</button></div></form>:
 <><h2>Unread enquiries</h2>{!unread.length&&'All caught up.'}{unread.map(r=><button className="listbtn" key={r.id} onClick={()=>open(r)}>{r.name}<Icon k="right"/></button>)}<div className="notify"><Controls/></div></>}
 {error&&<p role="alert" className="error">{error}</p>}</dialog></main>
}

