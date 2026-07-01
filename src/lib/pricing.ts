import { getProduct } from "./catalog";
import type { Configuration } from "./types";

export function configPrice(config: Configuration): number {
  const product = getProduct(config.productId);
  if (!product) return 0;
  const finish = product.finishes.find((f) => f.id === config.finishId);
  const material = product.materials.find((m) => m.id === config.materialId);
  const variant = product.variants.find((v) => v.id === config.variantId);
  const addons = config.addonIds
    .map((id) => getProduct(id)?.basePrice ?? 0)
    .reduce((a, b) => a + b, 0);
  return (
    product.basePrice +
    (finish?.priceDelta ?? 0) +
    (material?.priceDelta ?? 0) +
    (variant?.priceDelta ?? 0) +
    addons
  );
}

export function configLabel(config: Configuration): string {
  const product = getProduct(config.productId);
  if (!product) return "";
  const finish = product.finishes.find((f) => f.id === config.finishId);
  const material = product.materials.find((m) => m.id === config.materialId);
  const variant = product.variants.find((v) => v.id === config.variantId);
  const parts = [finish?.name, material?.name, variant?.name].filter(Boolean);
  return parts.join(" · ");
}

export function defaultConfig(productId: string): Configuration {
  const product = getProduct(productId);
  return {
    productId,
    finishId: product?.finishes[0]?.id ?? "",
    materialId: product?.materials[0]?.id ?? "",
    variantId: product?.variants[0]?.id ?? "",
    addonIds: [],
  };
}
