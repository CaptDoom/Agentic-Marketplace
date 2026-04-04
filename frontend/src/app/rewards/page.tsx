import { RewardsPage } from "@/components/swadesh/rewards-page";
import { getBadges, getProducts } from "@/lib/api";
import { mockBadgeResponse, mockProductsResponse } from "@/lib/mock-data";

export default async function RewardsRoutePage() {
  const [badgeResponse, productsResponse] = await Promise.all([getBadges(), getProducts({ page_size: 4 })]);
  const badgeData = badgeResponse.unlocked_states.length || badgeResponse.achievements.length ? badgeResponse : mockBadgeResponse;
  const products = productsResponse.items.length ? productsResponse.items : mockProductsResponse.items;

  return <RewardsPage badgeData={badgeData} featuredProducts={products.slice(0, 4)} />;
}
