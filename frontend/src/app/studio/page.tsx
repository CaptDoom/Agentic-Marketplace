import { SellerStudioPage } from "@/components/swadesh/seller-studio-page";
import { getSellerQueue } from "@/lib/api";
import { mockSellerQueue } from "@/lib/mock-data";

export default async function StudioRoutePage() {
  const sellers = await getSellerQueue();
  return <SellerStudioPage initialSellers={sellers.length ? sellers : mockSellerQueue} />;
}
