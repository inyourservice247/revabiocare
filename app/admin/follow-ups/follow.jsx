'use client'
import Alerts from '../reminders'
import React,{useState as use,useEffect,useRef} from 'react'
import Icon from '../desk-icon'
const states=['New','Contacted','Quoted','Follow-up','Ordered','Closed'],methods=['Call','WhatsApp','Email']
const date=n=>new Date(Date.now()+19800000+n*86400000).toISOString().slice(0,10)
const display=d=>new Date(d+'T12:00').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})
const stamp=at=>new Date(at).toLocaleString('en-GB',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit',timeZone:'Asia/Kolkata'})
const moment=d=>Date.parse(d.date+'T'+d.time+':00+05:30')
const bucket=r=>!r.due?'Unscheduled':moment(r.due)<=Date.now()?'Overdue':r.due.date===date(0)?'Today':'Upcoming'
export default function Follow({initial,selected}){
const [rows,set]=use(initial),[id,pick]=use(Math.max(0,initial.findIndex(x=>x.id===selected))),[filter,change]=use('All'),[q,search]=use(''),[dialog,pop]=use(''),[message,toast]=use(''),[list,showList]=use(!selected),[drafts,draft]=use({}),[notes,onlyNotes]=use(false)
const modal=useRef(),timeout=useRef(),r=rows[id],d=r.due,done=['Ordered','Closed'].includes(r.status)
const [busy,lock]=use(false),[error,fail]=use(''),[,tick]=use(0),[refresh,bump]=use(0)
useEffect(()=>{const t=setInterval(()=>tick(Date.now()),3000);return ()=>clearInterval(t)},[])
useEffect(()=>{if(!list&&!r.read)fetch('/api/admin/enquiries/'+r.id,{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({isRead:true})})},[id,list])
useEffect(()=>{fail("");if(dialog)modal.current.showModal();else modal.current.close()},[dialog])
function alert(t){toast(t);clearTimeout(timeout.current);timeout.current=setTimeout(()=>toast(''),2400)}
async function update(p,title,text=''){
 if(busy)return
 lock(true);fail('')
 try{
 const res=await fetch('/api/admin/enquiries/'+r.id,{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({revision:r.revision,isRead:true,product:p.product,qty:p.qty,state:p.status,due:p.due,event:{title,text}})})
 if(!res.ok)throw Error(res.status===409?'This enquiry changed. Reload before saving.':res.status===401?'Sign in again to save.':'Check the fields and follow-up time.')
 const {revision}=await res.json()
 set(rows.map((x,i)=>i===id?{...r,...p,revision,read:true,events:[{at:new Date().toISOString(),title,text},...r.events]}:x))
 if(title==='Private note')draft(old=>({...old,[id]:''}))
 onlyNotes(false);pop('');alert(title);bump(x=>x+1)
 }catch(e){fail(e.message||'Unable to save. Please retry.')}finally{lock(false)}
}
function select(i){pick(i);showList(false);onlyNotes(false);window.scrollTo(0,0)}
async function copy(v){try{await navigator.clipboard.writeText(v);alert('Copied to clipboard')}catch{alert('Select the text and copy manually')}}
const items=rows.map((x,i)=>({...x,i})).filter(x=>(filter==='All'||bucket(x)===filter)&&[x.name,x.product,x.id,x.message,x.phone,x.email].join(' ').toLowerCase().includes(q.trim().toLowerCase())).sort((a,b)=>filter==='All'?0:(a.due?.date+a.due?.time).localeCompare(b.due?.date+b.due?.time))
const contact=methods.includes(dialog)
function calendar(){
 const fmt=t=>new Date(t).toISOString().replace(/[-:]/g,'').slice(0,15)+'Z'
 const data=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Reva Biocare//Follow-up//EN','BEGIN:VEVENT','UID:'+r.id+'@revabiocare.vercel.app','DTSTAMP:'+fmt(Date.now()),'DTSTART:'+fmt(moment(d)),'DTEND:'+fmt(moment(d)+900000),'SUMMARY:Reva Biocare - '+d.method+' follow-up','URL:'+location.origin+'/admin/follow-ups?id='+r.id,'BEGIN:VALARM','ACTION:DISPLAY','TRIGGER:PT0S','DESCRIPTION:Reva Biocare follow-up','END:VALARM','END:VEVENT','END:VCALENDAR',''].join('\r\n')
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type:'text/calendar'}));a.download='Reva-follow-up.ics';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
function save(e){
e.preventDefault();const v=Object.fromEntries(new FormData(e.currentTarget))
if(dialog==='Edit enquiry'){if(v.status==='Ordered'&&!v.product.trim())return fail('Enter a product to confirm an order');let end=['Ordered','Closed'].includes(v.status);update({...v,product:v.product.trim(),qty:v.qty.trim(),...(end?{due:null}:{})},'Enquiry updated',v.product+' · '+v.qty+' · '+r.status+' → '+v.status+(d&&end?' · Follow-up cancelled':''));return}
if(dialog==='Complete follow-up'){update({due:null},d.method+' completed',v.result.trim()||d.task);return}
if(dialog==='Cancel follow-up'){update({due:null},'Follow-up cancelled',d.task);return}
if(contact){update({},dialog+' logged',v.result.trim());return}
if(!v.task.trim())return fail('Add a follow-up task')
if(!(moment(v)>Date.now()))return fail('Choose a future time in IST.')
update({due:v},v.method+(d?' rescheduled':' scheduled'),display(v.date)+' · '+v.time+' · '+v.task)
}
return <div className="followDesk"><header><div className="top"><img src="/admin-light.svg" alt="Reva Biocare"/><span className="divider">Administration</span><a href="/admin" className="demo">← Dashboard</a></div></header><Alerts refresh={refresh}/>
<main inert={busy} className={list?'listing':''}><div className="heading"><div><div className="eyebrow">Enquiry management</div><h1>Enquiries &amp; follow-ups</h1></div><span className="date">{display(date(0))} · IST</span></div>
<div className="workspace"><aside className="card"><div className="pad"><div className="between"><h2>Inbox</h2><small>{items.length} of {rows.length}</small></div>
<div className="search"><Icon k="search"/><input aria-label="Search enquiries" type="search" placeholder="Search enquiries" value={q} onChange={e=>search(e.target.value)}/></div>
<div className="filters">{['All','Overdue','Today','Upcoming'].map(f=><button key={f} aria-pressed={filter===f} onClick={()=>change(f)}>{f} <b>{f==='All'?rows.length:rows.filter(x=>bucket(x)===f).length}</b></button>)}</div></div>
<div className="entries">{items.map(x=><button key={x.id} className={'entry '+(x.i===id?'active':'')} onClick={()=>select(x.i)}><span className="between"><b>{x.name}</b><small className={bucket(x)}>{x.due?bucket(x)==='Upcoming'?display(x.due.date).slice(0,-5):bucket(x):x.status}</small></span><span>{x.product||'General enquiry'} {x.qty}</span><small>{x.email}</small></button>)}{!items.length&&<button onClick={()=>{search('');change('All')}}>Clear filters</button>}</div></aside>
<div className="content"><button className="back" onClick={()=>{showList(true);window.scrollTo(0,0)}}><Icon k="left"/>Inbox · {rows.filter(x=>bucket(x)==='Overdue').length} overdue · {rows.filter(x=>bucket(x)==='Today').length} later today</button>
<div className="stack"><section className="card info"><div className="between"><div className="row"><b className="eyebrow">RB-{r.id.slice(0,8)}</b><span className="status">{r.status}</span></div><button className="border" onClick={()=>pop('Edit enquiry')}>Edit enquiry</button></div>
<div className="customer"><span className="initials">{r.name.split(' ').slice(0,2).map(n=>n[0]).join('')}</span><div><h2>{r.name}</h2><div className="muted">{stamp(r.date)} IST</div></div></div>
{[r.email,r.phone].map((v,i)=><div className="contact" key={v}><span>{v}</span><button aria-label={i?'Copy phone':'Copy email'} onClick={()=>copy(v)}><svg className="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 5V3H3v13h2"/></svg>Copy</button></div>)}
<div className="actions">{methods.map((m,i)=><button key={m} className="border" onClick={()=>pop(m)}>{i===2?<Icon k="mail"/>:<svg className="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round"><path d={i?'M4 17A10 10 0 1 1 8 21L2 22zM8 7l2 3-1 1q1 3 4 4l1-1 3 1.5q-.6 3-4 1.6Q7 14 7 9Z':'M6 3h3l1.5 5L8 10q2 4 6 6l2-2.5 5 1.5v3q0 3-3 3Q5 19 3 6q0-3 3-3Z'}/></svg>}{m}</button>)}</div>
<div className="req"><div className="eyebrow">Requirement</div>{(r.product||r.qty)&&<div className="between"><h2>{r.product}</h2><b>{r.qty}</b></div>}<p>{r.message}</p></div></section>
<section className="card private"><h2>Private notes</h2><p className="muted">For your team only</p><textarea aria-label="Private note" rows="3" placeholder="Add a note about this enquiry…" maxLength={10000} value={drafts[id]||''} onChange={e=>draft({...drafts,[id]:e.target.value})}/><div className="between"><small>Saved in activity history</small><button className="primary" disabled={busy||!drafts[id]?.trim()} onClick={()=>{update({},'Private note',drafts[id].trim())}}>Add note</button></div></section>
</div><div className="stack"><section className="next"><div className="between"><span className="eyebrow">Next follow-up</span><Icon k="clock"/></div>
{d?<><h2>{bucket(r)==='Today'?'Today':display(d.date)} · {d.time}</h2><p><b>{d.method}</b> · {d.task}</p>{bucket(r)==='Overdue'&&<p className="late">Overdue</p>}<div className="row"><button className="gold" onClick={()=>pop('Complete follow-up')}><Icon k="check"/>Complete</button><button onClick={()=>pop('Reschedule')}>Reschedule</button><button aria-label="Cancel follow-up" title="Cancel follow-up" onClick={()=>pop('Cancel follow-up')}><Icon k="x"/></button></div>{moment(d)>Date.now()&&<button onClick={calendar}>Download calendar reminder ↓</button>}</>:<><h2>{done?r.status:'Nothing scheduled'}</h2>{done?<p>Change the status to reopen this enquiry.</p>:<button className="gold" onClick={()=>pop('Schedule follow-up')}>+ Schedule follow-up</button>}</>}</section>
<section className="card history"><div className="between"><h2>Activity history</h2><button className="border" aria-pressed={notes} onClick={()=>onlyNotes(!notes)}>{notes?'Show all':'Notes only'}</button></div>
<div className="log">{r.events.filter(x=>!notes||x.title==='Private note').map((x,i)=><article key={i}><small>{stamp(x.at)}</small><b>{x.title}</b>{x.text&&<p>{x.text}</p>}</article>)}{notes&&!r.events.some(x=>x.title==='Private note')&&<p>No private notes yet.</p>}</div></section></div></div></div>
<footer>Reminders appear in the admin panel · All times IST</footer></main>
<dialog ref={modal} onCancel={e=>busy?e.preventDefault():pop('')} aria-label={dialog||'Action'}><form key={dialog} onSubmit={save}><div className="between"><h2>{dialog}</h2><button type="button" disabled={busy} aria-label="Close" onClick={()=>pop('')}><Icon k="x"/></button></div>
{dialog==='Edit enquiry'?<><label>Product<input name="product" defaultValue={r.product}/></label><label>Quantity<input name="qty" defaultValue={r.qty}/></label><label>Status<select name="status" defaultValue={r.status}>{states.map(s=><option key={s}>{s}</option>)}</select></label><p>Ordered and Closed clear the next follow-up. The original message stays unchanged.</p></>:contact?<><p><a target="_blank" rel="noopener" href={dialog==='Email'?'mailto:'+encodeURIComponent(r.email).replace('%40','@'):dialog==='Call'?'tel:'+r.phone.replace(/[^+0-9]/g,''):'https://wa.me/'+(r.phone.replace(/\D/g,'').length===10?'91':'')+r.phone.replace(/\D/g,'')}>Open {dialog} ↗</a> · {dialog==='Email'?r.email:r.phone}</p><p>Log your conversation below. Saving does not send a message.</p><label>Conversation notes<textarea rows="5" name="result" required/></label></>:dialog==='Cancel follow-up'?<p>Remove this reminder for {r.name}? The cancellation will appear in the activity history.</p>:dialog==='Complete follow-up'?<label>Outcome<textarea name="result" rows="4" placeholder="What did the customer say?"/></label>:<><label>Method<select name="method" defaultValue={d?.method}>{methods.map(m=><option key={m}>{m}</option>)}</select></label><label>Date<input required name="date" type="date" min={date(0)} defaultValue={d?.date>=date(0)?d.date:date(1)}/></label><label>Time (IST)<input required name="time" type="time" defaultValue={d?.time||'10:00'}/></label><label>Task<textarea name="task" required rows="3" defaultValue={d?.task}/></label></>}
{error&&<p role="alert">{error}</p>}<button className="primary" disabled={busy}>{busy?'Saving…':contact?'Log activity':dialog==='Complete follow-up'?'Mark complete':dialog==='Cancel follow-up'?'Remove follow-up':dialog==='Edit enquiry'?'Save changes':'Save follow-up'}</button></form></dialog>
{error&&!dialog&&<p className="toast" role="alert">{error}</p>}{message&&<div className="toast" role="status">{message}</div>}</div>}


