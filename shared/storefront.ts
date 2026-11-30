export const products = [
  { id: "serum", category: "Serum", name: "Hydrating Serum", description: "Soft, glowing and hydrated skin." },
  { id: "cleanser", category: "Cleanser", name: "Gentle Cleanser", description: "A gentle first step in your skincare routine." },
  { id: "cream", category: "Cream", name: "Daily Glow Cream", description: "A face cream for your everyday skincare routine." },
  { id: "lotion", category: "Lotion", name: "Hydrating Lotion", description: "A moisturizing lotion in a pump bottle." },
] as const;

export const featured = products[0];
export type Product = (typeof products)[number];
type ProductId = Product["id"];
export type Collection = "favorites" | "bag";
export type View =
  | { kind: "product"; product: Product }
  | { kind: Collection }
  | { kind: "info"; title: string; message: string };

export interface SavedItems {
  favorites: ProductId[];
  bag: Partial<Record<ProductId, number>>;
}

export const socials = [
  { file: "youtube.svg", label: "YouTube" },
  { file: "whatsapp.svg", label: "WhatsApp" },
  { file: "messenger.svg", label: "Messenger" },
];

export const information: Record<string, string> = {
  About: "Skins is a skincare storefront featuring serum, cleanser, cream, and lotion.",
  Contact: "Contact details will be available when the shop launches.",
  Address: "Store address details will be available when the shop launches.",
  Policy: "This storefront demo saves your favorites and bag in this browser. Orders and payments are unavailable.",
};

export function asset(file: string) {
  return `../assets/${file}`;
}

export function filterProducts(query: string) {
  const search = query.trim().toLowerCase();
  return products.filter(({ name, category }) =>
    `${name} ${category}`.toLowerCase().includes(search),
  );
}

export function viewTitle(view: View | null) {
  if (view?.kind === "product") return view.product.name;
  if (view?.kind === "info") return view.title;
  if (view?.kind === "favorites") return "Favorites";
  return "Shopping bag";
}

export function collectionProducts(saved: SavedItems, collection: Collection) {
  return products.filter(({ id }) =>
    collection === "bag" ? (saved.bag[id] ?? 0) > 0 : saved.favorites.includes(id),
  );
}

export function bagCount(saved: SavedItems) {
  return Object.values(saved.bag).reduce((sum, quantity) => sum + quantity, 0);
}

export function changeBag(saved: SavedItems, id: ProductId, quantity: number): SavedItems {
  const bag = { ...saved.bag };
  const next = Math.max(0, Math.min(99, quantity));
  if (next === 0) delete bag[id];
  else bag[id] = next;
  return { ...saved, bag };
}

export function toggleFavorite(saved: SavedItems, id: ProductId): SavedItems {
  const favorites = saved.favorites.includes(id)
    ? saved.favorites.filter((item) => item !== id)
    : [...saved.favorites, id];
  return { ...saved, favorites };
}

function key(framework: string) {
  return `skins-frameworks:${framework}`;
}

export function readSaved(framework: string): SavedItems {
  const saved: SavedItems = { favorites: [], bag: {} };
  try {
    const raw = JSON.parse(localStorage.getItem(key(framework)) ?? "{}");
    for (const { id } of products) {
      if (Array.isArray(raw?.favorites) && raw.favorites.includes(id)) saved.favorites.push(id);
      const quantity = raw?.bag?.[id];
      if (Number.isSafeInteger(quantity) && quantity > 0 && quantity <= 99) saved.bag[id] = quantity;
    }
  } catch {
    return { favorites: [], bag: {} };
  }
  return saved;
}

export function saveItems(framework: string, saved: SavedItems) {
  try {
    localStorage.setItem(key(framework), JSON.stringify(saved));
  } catch {
    // The current page continues to work when browser storage is unavailable.
  }
}
