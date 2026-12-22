import { redirect } from 'next/navigation';

// Property News ek hi jagah hai — purana /notifications page.
// /news ke purane link wahi bhej diye jaate hain.
export default function NewsPage() {
  redirect('/notifications');
}
