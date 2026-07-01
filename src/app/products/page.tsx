import { Suspense } from "react";
import { ListingView } from "@/components/listing/listing-view";

export const metadata = { title: "Shop — Aura Acoustics" };

export default function ProductsPage() {
  return (
    <Suspense>
      <ListingView />
    </Suspense>
  );
}
