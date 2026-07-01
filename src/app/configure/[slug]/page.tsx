import { notFound } from "next/navigation";
import { getProduct, PRODUCTS } from "@/lib/catalog";
import { ConfiguratorView } from "@/components/configurator/configurator-view";

export function generateStaticParams() {
  return PRODUCTS.filter((p) => p.configurable).map((p) => ({ slug: p.slug }));
}

export const metadata = { title: "Configurator — Aura Acoustics" };

export default async function ConfigurePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product || !product.configurable) notFound();
  return <ConfiguratorView productId={product.id} />;
}
