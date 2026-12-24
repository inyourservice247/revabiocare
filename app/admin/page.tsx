import {redirect} from 'next/navigation'
import {hasSession} from '@/lib/server/auth'
import {db} from '@/lib/server/db'
import Desk from './inbox'
export default async function Admin({searchParams}:{searchParams:Promise<{view?:string;q?:string}>}){
 if(!await hasSession())redirect('/admin/login')
 const params=await searchParams,sql=db()
 const [rows,products]=await Promise.all([sql`select id,name,email,phone,requirement,created_at,is_read,workflow_status,admin_product,admin_qty from enquiries order by created_at desc`,sql`select name from products order by name`])
 const records=rows.map(x=>{
 const text=String(x.requirement)
 const simple=text.trim().match(/^([A-Za-z][\w-]{2,})[ \t]+(\d+(?:\.\d+)?[ \t]*(?:kgs?|mg|g|ml|litres?|units?|mt|tons?|l))$/i)
 const product=x.admin_product??(text.match(/^Product:[ \t]*([^\r\n]+)/im)?.[1]||text.match(/^Enquiry for[ \t]+([^\r\n]+)/im)?.[1]||simple?.[1]||'').trim()
 return {id:x.id,name:x.name,email:x.email,phone:x.phone,note:text,product,qty:x.admin_qty??(text.match(/^Quantity:[ \t]*([^\r\n]+)/im)?.[1]||simple?.[2]||''),state:x.workflow_status,read:x.is_read,date:new Date(x.created_at).toISOString()}
 })
 return <Desk initial={records} products={products.map(p=>String(p.name))} inbox={params.view==='inbox'} query={params.q||''}/>
}
