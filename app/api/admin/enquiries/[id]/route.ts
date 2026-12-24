import {NextRequest,NextResponse} from 'next/server'
import {hasSession} from '@/lib/server/auth'
import {db} from '@/lib/server/db'
import {z} from 'zod'
const schema=z.object({isRead:z.boolean().optional(),state:z.enum(['New','Contacted','Follow-up','Quoted','Ordered','Closed']).optional(),product:z.string().trim().max(4000).optional(),qty:z.string().trim().max(4000).optional(),revision:z.number().int().nonnegative().optional(),
 due:z.object({date:z.string().regex(/^\d{4}-\d\d-\d\d$/),time:z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),method:z.enum(['Call','WhatsApp','Email']),task:z.string().trim().min(1).max(4000)}).nullable().optional(),
 event:z.object({title:z.string().min(1).max(100),text:z.string().max(12000)}).optional()}).strict()
export async function PATCH(req:NextRequest,{params}:{params:Promise<{id:string}>}){
 if(!await hasSession())return NextResponse.json({},{status:401})
 const {id}=await params
 const parsed=schema.safeParse(await req.json().catch(()=>null))
 if(!parsed.success||!z.string().uuid().safeParse(id).success)return NextResponse.json({},{status:400})
 const v=parsed.data
 const end=v.state==='Ordered'||v.state==='Closed'
 const when=v.due?Date.parse(v.due.date+'T'+v.due.time+':00+05:30'):0
 if((v.due&&(!(when>Date.now())||end))||(v.state==='Ordered'&&!v.product)||((v.event||v.due!==undefined||v.qty!==undefined)&&v.revision===undefined))return NextResponse.json({},{status:400})
 const event=v.event??(v.state?{title:'Enquiry updated',text:v.state+' · '+v.product}:null)
 const log=event?[{...event,at:new Date().toISOString()}]:[]
 const rows=await db()`update enquiries set is_read=coalesce(${v.isRead??null}::boolean,is_read),
 workflow_status=coalesce(${v.state??null}::text,workflow_status),admin_product=coalesce(${v.product??null}::text,admin_product),
 admin_qty=coalesce(${v.qty??null}::text,admin_qty),
 follow_due=case when ${end||v.due!==undefined} then ${v.due?JSON.stringify(v.due):null}::jsonb else follow_due end,
 admin_history=${JSON.stringify(log)}::jsonb || admin_history,
 admin_revision=admin_revision+${event||v.due!==undefined||v.product!==undefined||v.qty!==undefined?1:0}::int,
 updated_at=now() where id=${id} and (${v.revision??null}::int is null or admin_revision=${v.revision??null}::int)
 and (${!v.due} or workflow_status not in ('Closed','Ordered'))
 returning admin_revision`
 return NextResponse.json({ok:!!rows.length,revision:rows[0]?.admin_revision},{status:rows.length?200:409})
}