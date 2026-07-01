export type CategoryId = "over-ear" | "earbuds" | "accessories";

export type StockStatus =
  | { kind: "in-stock" }
  | { kind: "low-stock"; remaining: number }
  | { kind: "preorder"; ships: string };

export interface Finish {
  id: string;
  name: string;
  /** primary shell color */
  hex: string;
  /** darker shade for depth */
  shade: string;
  /** highlight tone */
  glow: string;
  priceDelta: number;
}

export interface MaterialOption {
  id: string;
  name: string;
  description: string;
  priceDelta: number;
  swatch: string;
}

export interface VariantOption {
  id: string;
  name: string;
  blurb: string;
  priceDelta: number;
  specs: Record<string, string>;
}

export type ArtKind =
  | "headphones"
  | "earbuds"
  | "stand"
  | "case"
  | "cable"
  | "dac"
  | "pads"
  | "adapter";

export interface Product {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  category: CategoryId;
  basePrice: number;
  rating: number;
  reviews: number;
  art: ArtKind;
  /** default art color for non-configurable products */
  artColor: string;
  stock: StockStatus;
  badges: string[];
  configurable: boolean;
  description: string;
  baseSpecs: Record<string, string>;
  finishes: Finish[];
  materials: MaterialOption[];
  variants: VariantOption[];
  /** product ids offered as add-ons in the configurator */
  addonIds: string[];
  /** filterable color names (for listing color filter) */
  colorTags: string[];
  materialTags: string[];
}

export interface Configuration {
  productId: string;
  finishId: string;
  materialId: string;
  variantId: string;
  addonIds: string[];
}

export interface CartLine {
  key: string;
  productId: string;
  qty: number;
  config?: Configuration;
  unitPrice: number;
  label: string;
}

export interface SavedConfig {
  id: string;
  savedAt: string;
  config: Configuration;
  price: number;
  label: string;
}

export type OrderStep = "confirmed" | "assembly" | "shipped" | "delivered";

export interface Order {
  id: string;
  placedAt: string;
  items: { name: string; qty: number; price: number }[];
  total: number;
  status: OrderStep;
  eta: string;
}
