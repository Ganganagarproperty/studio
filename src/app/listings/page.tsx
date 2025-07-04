
import { ListingsClient } from '@/components/ListingsClient';
import { properties as sampleProperties } from '@/lib/data';

export default async function ListingsPage() {
  return <ListingsClient initialProperties={sampleProperties} />;
}
