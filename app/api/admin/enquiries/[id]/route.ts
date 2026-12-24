import {NextRequest,NextResponse} from 'next/server'
import {hasSession} from '@/lib/server/auth'
import {db} from '@/lib/server/db'
import {z} from 'zod'
const schema=z.object({isRead:z.boolean().optional(),state:z.enum(['New','Follow-up','Quoted','Ordered','Closed']).optional(),product:z.string().trim().max(4000).optional()}).strict()
export async function PATCH(req:NextRequest,{params}:{params:Promise<{id:string}>}){
 if(!await hasSession())return NextResponse.json({},{status:401})
 const {id}=await params
 const parsed=schema.safeParse(await req.json().catch(()=>null))
 if(!parsed.success||!z.string().uuid().safeParse(id).success)return NextResponse.json({},{status:400})
 const v=parsed.data
 const rows=await db()`update enquiries set is_read=coalesce(${v.isRead??null}::boolean,is_read),workflow_status=coalesce(${v.state??null}::text,workflow_status),admin_product=coalesce(${v.product??null}::text,admin_product),updated_at=now() where id=${id} returning id`
 return NextResponse.json({ok:!!rows.length},{status:rows.length?200:404})
}
