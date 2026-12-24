import {getUser,getPurchases,setUser,setPurchases} from '@/lib/app-auth'
const fail=(error:string,status=400)=>Response.json({error},{status})
export async function GET(){return Response.json({active:!!await getUser()})}
export async function POST(req:Request){
 if(req.headers.get('x-workspace')!=='1')return fail('Invalid request',403)
 const data=await req.json().catch(()=>null); if(!data)return fail('Invalid form')
 const {action,password,quantity,paise,id,status}=data
 const text=(s:unknown)=>typeof s==='string'?s.trim():''
 const email=text(data.email).toLowerCase(),name=text(data.name),product=text(data.product)
 if(action==='signup'||action==='login'){
  if(!/^\S+@\S+\.\S+$/.test(email)||typeof password!=='string'||password.length<8)return fail('Use a valid email and a password of at least 8 characters.')
  if(action==='signup'&&!name)return fail('Enter your name.')
  await setUser({email,name:name||email.split('@')[0]});return Response.json({ok:true})
 }
 if(action==='logout'){await setUser(null);return Response.json({ok:true})}
 const user=await getUser(); if(!user)return fail('Sign in again to continue.',401)
 const rows=await getPurchases()
 if(action==='buy'){
  if(!product||!Number.isInteger(quantity)||quantity<1||!Number.isInteger(paise)||paise<100)return fail('Check the item, quantity and unit budget.')
  const item={id:crypto.randomUUID(),product,quantity,paise,status:'Review' as const};await setPurchases([item,...rows]);return Response.json({id:item.id})
 }
 if(action==='decide'){
  if(!['Approved','Declined'].includes(status))return fail('Invalid decision.')
  await setPurchases(rows.map(r=>r.id===id?{...r,status}:r));return Response.json({ok:true})
 }
 return fail('Unknown action')
}
