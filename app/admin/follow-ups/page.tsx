import {redirect} from 'next/navigation'
import {hasSession} from '@/lib/server/auth'
import {db} from '@/lib/server/db'
import Follow from './follow'
import './follow.css'
export default async function FollowPage({searchParams}:{searchParams:Promise<{id?:string}>}){
 if(!await hasSession())redirect('/admin/login')
 const {id}=await searchParams,sql=db()
 const rows=await sql`select id,name,email,phone,requirement,created_at,is_read,workflow_status,admin_product,admin_qty,follow_due,admin_history,admin_revision from enquiries order by created_at desc`
 const records=rows.map(x=>{
 const text=String(x.requirement)
 const simple=text.trim().match(/^([A-Za-z][\w-]{2,})[ \t]+(\d+(?:\.\d+)?[ \t]*(?:kgs?|mg|g|ml|litres?|units?|mt|tons?|l))$/i)
 const product=x.admin_product??(text.match(/^Product:[ \t]*([^\r\n]+)/im)?.[1]||text.match(/^Enquiry for[ \t]+([^\r\n]+)/im)?.[1]||simple?.[1]||'').trim()
 return {id:x.id,name:x.name,email:x.email,phone:x.phone,revision:x.admin_revision,due:x.follow_due,events:[...x.admin_history,{title:'Enquiry received',at:new Date(x.created_at).toISOString()}],message:text,product,qty:x.admin_qty??(text.match(/^Quantity:[ \t]*([^\r\n]+)/im)?.[1]||simple?.[2]||''),status:x.workflow_status,read:x.is_read,date:new Date(x.created_at).toISOString()}
 })
 return records.length?<Follow initial={records} selected={id||''}/>:<a href="/admin">No enquiries yet · Dashboard</a>
}