import { cookies } from 'next/headers'
import Popup from '../../Popup'
export default async function Bridge() {
  return <Popup csrf={(await cookies()).get('__Host-pv_bootstrap')?.value || ''} />
}
