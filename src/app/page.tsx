
import { HomeClient } from '@/components/HomeClient';
import { properties as sampleProperties } from '@/lib/data';

export default async function Home() {
  return <HomeClient initialProperties={sampleProperties} />;
}
