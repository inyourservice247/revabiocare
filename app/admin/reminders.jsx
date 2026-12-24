'use client'
import {useEffect,useState} from 'react'
export default function Alerts({refresh=0}){
 const [items,set]=useState([]),[now,tick]=useState(0),[error,warn]=useState(false)
 useEffect(()=>{
 let active=true
 async function poll(){
 try{const res=await fetch('/api/admin/reminders',{cache:'no-store'})
 if(!res.ok)throw Error()
 const data=await res.json()
 if(active){set(data);warn(false)}
 }catch{if(active)warn(true)}
 }
 poll();tick(Date.now())
 const timer=setInterval(()=>tick(Date.now()),3000),sync=setInterval(poll,30000)
 window.addEventListener('focus',poll)
 return ()=>{active=false;clearInterval(timer);clearInterval(sync);window.removeEventListener('focus',poll)}
 },[refresh])
 const due=items.filter(x=>Date.parse(x.date+'T'+x.time+':00+05:30')<=now)
 const today=items.filter(x=>x.date===new Date(now+19800000).toISOString().slice(0,10)&&!due.includes(x))
 const next=due[0]||today[0]
 return <div role="status" aria-live="polite">{error&&<p>Reminders could not refresh. Check your connection or sign in again.</p>}{next&&<a style={{display:'block',textAlign:'center',font:'bold 14px Arial',padding:14,background:due.length?'#ffe2c1':'#eee6cf',color:'#123333'}} href={'/admin/follow-ups?id='+next.id}>{due.length?due.length+' follow-up'+(due.length===1?'':'s')+' due now':today.length+' scheduled today'} · {next.time} IST · Review →</a>}</div>
}