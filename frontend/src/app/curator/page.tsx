import { CuratorPage } from "@/components/swadesh/curator-page";
import { getProducts } from "@/lib/api";
import { mockProductsResponse } from "@/lib/mock-data";

export default async function CuratorRoutePage() {
  const response = await getProducts({ page_size: 6 });
  const items = response.items.length ? response.items : mockProductsResponse.items;
  return <CuratorPage featuredProducts={items.slice(0, 6)} />;
}
