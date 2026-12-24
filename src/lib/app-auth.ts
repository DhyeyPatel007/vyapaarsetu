import 'server-only'
import { cookies } from 'next/headers'
export type DemoUser={name:string;email:string}
export type Purchase={id:string;product:string;paise:number;quantity:number;status:'Review'|'Approved'|'Declined'}
const userKey='vs-user', purchaseKey='vs-purchases'
const opts={httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'lax' as const,path:'/',maxAge:60*60*24*30}
export async function getUser():Promise<DemoUser|null>{try{const v=(await cookies()).get(userKey)?.value;return v?JSON.parse(Buffer.from(v,'base64url').toString()):null}catch{return null}}
export async function getPurchases():Promise<Purchase[]>{try{const v=(await cookies()).get(purchaseKey)?.value;return v?JSON.parse(Buffer.from(v,'base64url').toString()):[]}catch{return[]}}
export async function setUser(u:DemoUser|null){const c=await cookies();u?c.set(userKey,Buffer.from(JSON.stringify(u)).toString('base64url'),opts):c.set(userKey,'',{...opts,maxAge:0})}
export async function setPurchases(p:Purchase[]){(await cookies()).set(purchaseKey,Buffer.from(JSON.stringify(p)).toString('base64url'),opts)}
