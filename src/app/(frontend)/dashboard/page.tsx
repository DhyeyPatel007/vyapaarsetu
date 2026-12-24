import {redirect} from 'next/navigation'
import {getUser,getPurchases} from '@/lib/app-auth'
import Board from '../Board'
export default async function Page(){const user=await getUser();if(!user)redirect('/login');return <Board name={user.name} initial={await getPurchases()}/>}
