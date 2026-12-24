import {hasSession} from '@/lib/server/auth'
import {db} from '@/lib/server/db'
export async function GET(){
 if(!await hasSession())return Response.json({},{status:401})
 return Response.json(await db()`select id,follow_due->>'date' as date,follow_due->>'time' as time from enquiries where follow_due is not null order by 2,3`,{headers:{'Cache-Control':'private, no-store'}})
}