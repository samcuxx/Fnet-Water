import { prisma } from "@/lib/prisma";
import { isDatabaseConnected } from "@/lib/auth-store";

export type ProductType = "REFILLABLE_BOTTLE" | "TAKEAWAY_BOTTLE" | "BULK_SUPPLY";

export interface StoredProduct {
  id: string;
  name: string;
  type: ProductType;
  description: string;
  price: number; // in GH₵
  depositFee: number; // in GH₵ (applies to refillable bottles if no return)
  stockQuantity: number;
  image?: string;
  isActive: boolean;
  unit: string;
  createdAt: string;
}

const DEFAULT_SEED_PRODUCTS: StoredProduct[] = [
  {
    id: "prod_001",
    name: "18.9L Refill",
    type: "REFILLABLE_BOTTLE",
    description: "Reusable bottle returned or brought back to be refilled with fresh mineral water.",
    price: 25.0,
    depositFee: 80.0,
    stockQuantity: 450,
    unit: "bottle",
    image: "/images/product/fnet-18l-bottle.jpg",
    isActive: true,
    createdAt: "2026-01-15T00:00:00.000Z",
  },
  {
    id: "prod_005",
    name: "18.9L Non-Refill",
    type: "TAKEAWAY_BOTTLE",
    description: "New sealed bottle sold as a single-use product. Customers keep it and do not return it for refilling.",
    price: 105.0,
    depositFee: 0.0,
    stockQuantity: 280,
    unit: "bottle",
    image: "/images/product/fnet-18l-bottle.jpg",
    isActive: true,
    createdAt: "2026-01-15T00:00:00.000Z",
  },
  {
    id: "prod_002",
    name: "500ml Bottled Water (Pack of 24)",
    type: "TAKEAWAY_BOTTLE",
    description: "Convenient shrink-wrapped pack for home, executive meetings, and events.",
    price: 35.0,
    depositFee: 0.0,
    stockQuantity: 320,
    unit: "pack",
    image: "/images/product/fnet-water-bottles-pack.jpg",
    isActive: true,
    createdAt: "2026-01-15T00:00:00.000Z",
  },
  {
    id: "prod_003",
    name: "750ml Premium Bottled Water (Pack of 16)",
    type: "TAKEAWAY_BOTTLE",
    description: "Eco-friendly mineral water bottles for dining and corporate functions.",
    price: 40.0,
    depositFee: 0.0,
    stockQuantity: 180,
    unit: "pack",
    image: "/images/product/fnet-water-bottles-pack.jpg",
    isActive: true,
    createdAt: "2026-01-15T00:00:00.000Z",
  },
  {
    id: "prod_004",
    name: "Commercial Water Supply (1,000L Tanker)",
    type: "BULK_SUPPLY",
    description: "Dedicated food-grade water tanker delivery for overhead and underground tanks.",
    price: 450.0,
    depositFee: 0.0,
    stockQuantity: 45,
    unit: "1,000L",
    image: "/images/logistics/delivery-van.jpg",
    isActive: true,
    createdAt: "2026-01-15T00:00:00.000Z",
  },
];

const globalForProducts = globalThis as unknown as {
  memoryProducts?: Map<string, StoredProduct>;
};

const memoryProducts: Map<string, StoredProduct> = (() => {
  if (globalForProducts.memoryProducts) {
    for (const p of DEFAULT_SEED_PRODUCTS) {
      if (!globalForProducts.memoryProducts.has(p.id)) {
        globalForProducts.memoryProducts.set(p.id, { ...p });
      }
    }
    return globalForProducts.memoryProducts;
  }
  const map = new Map<string, StoredProduct>(DEFAULT_SEED_PRODUCTS.map((p) => [p.id, { ...p }]));
  if (process.env.NODE_ENV !== "production") {
    globalForProducts.memoryProducts = map;
  }
  return map;
})();

/**
 * Get all active products
 */
export async function getActiveProducts(): Promise<StoredProduct[]> {
  const dbOnline = await isDatabaseConnected();
  if (dbOnline) {
    try {
      const dbProducts = await prisma.product.findMany({
        where: { isActive: true },
        orderBy: { price: "asc" },
      });
      if (dbProducts.length > 0) {
        return dbProducts.map((p) => ({
          id: p.id,
          name: p.name,
          type: p.type as ProductType,
          description: p.description || "",
          price: p.price,
          depositFee: p.depositFee,
          stockQuantity: p.stockQuantity,
          image: p.image || undefined,
          isActive: p.isActive,
          unit: p.type === "REFILLABLE_BOTTLE" ? "bottle" : p.type === "BULK_SUPPLY" ? "1,000L" : "pack",
          createdAt: p.createdAt.toISOString(),
        }));
      }
    } catch {
      // Fallback to memory
    }
  }

  return Array.from(memoryProducts.values()).filter((p) => p.isActive);
}

/**
 * Get single product by ID
 */
export async function getProductById(id: string): Promise<StoredProduct | null> {
  const dbOnline = await isDatabaseConnected();
  if (dbOnline) {
    try {
      const p = await prisma.product.findUnique({ where: { id } });
      if (p) {
        return {
          id: p.id,
          name: p.name,
          type: p.type as ProductType,
          description: p.description || "",
          price: p.price,
          depositFee: p.depositFee,
          stockQuantity: p.stockQuantity,
          image: p.image || undefined,
          isActive: p.isActive,
          unit: p.type === "REFILLABLE_BOTTLE" ? "bottle" : p.type === "BULK_SUPPLY" ? "1,000L" : "pack",
          createdAt: p.createdAt.toISOString(),
        };
      }
    } catch {
      // Fallback
    }
  }

  return memoryProducts.get(id) || null;
}

/**
 * Get all products (including inactive) for Admin management
 */
export async function getAllProducts(): Promise<StoredProduct[]> {
  const dbOnline = await isDatabaseConnected();
  if (dbOnline) {
    try {
      const dbProducts = await prisma.product.findMany({
        orderBy: { createdAt: "desc" },
      });
      if (dbProducts.length > 0) {
        return dbProducts.map((p) => ({
          id: p.id,
          name: p.name,
          type: p.type as ProductType,
          description: p.description || "",
          price: p.price,
          depositFee: p.depositFee,
          stockQuantity: p.stockQuantity,
          image: p.image || undefined,
          isActive: p.isActive,
          unit:
            p.type === "REFILLABLE_BOTTLE"
              ? "bottle"
              : p.type === "BULK_SUPPLY"
              ? "1,000L"
              : "pack",
          createdAt: p.createdAt.toISOString(),
        }));
      }
    } catch {
      // Fallback to memory
    }
  }

  return Array.from(memoryProducts.values()).sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export async function createProductRecord(input: {
  name: string;
  type: ProductType;
  description?: string;
  price: number;
  depositFee?: number;
  stockQuantity?: number;
  unit?: string;
  image?: string;
  isActive?: boolean;
}): Promise<StoredProduct> {
  const id = `prod_${Date.now().toString(36)}`;
  const unit =
    input.unit?.trim() ||
    (input.type === "REFILLABLE_BOTTLE"
      ? "bottle"
      : input.type === "BULK_SUPPLY"
      ? "1,000L"
      : "pack");

  const record: StoredProduct = {
    id,
    name: input.name.trim(),
    type: input.type,
    description: input.description?.trim() || "",
    price: Number(input.price),
    depositFee: Number(input.depositFee ?? 0),
    stockQuantity: Number(input.stockQuantity ?? 100),
    unit,
    image: input.image?.trim() || undefined,
    isActive: input.isActive ?? true,
    createdAt: new Date().toISOString(),
  };

  const dbOnline = await isDatabaseConnected();
  if (dbOnline) {
    try {
      const created = await prisma.product.create({
        data: {
          name: record.name,
          type: record.type,
          description: record.description,
          price: record.price,
          depositFee: record.depositFee,
          stockQuantity: record.stockQuantity,
          image: record.image,
          isActive: record.isActive,
        },
      });
      return {
        ...record,
        id: created.id,
        createdAt: created.createdAt.toISOString(),
      };
    } catch {
      // Fallback to memory
    }
  }

  memoryProducts.set(id, record);
  return record;
}

export async function updateProductRecord(
  id: string,
  updates: Partial<{
    name: string;
    type: ProductType;
    description: string;
    price: number;
    depositFee: number;
    stockQuantity: number;
    unit: string;
    image: string;
    isActive: boolean;
  }>
): Promise<StoredProduct | null> {
  const dbOnline = await isDatabaseConnected();
  if (dbOnline) {
    try {
      const updated = await prisma.product.update({
        where: { id },
        data: {
          ...(updates.name !== undefined ? { name: updates.name.trim() } : {}),
          ...(updates.type !== undefined ? { type: updates.type } : {}),
          ...(updates.description !== undefined
            ? { description: updates.description.trim() }
            : {}),
          ...(updates.price !== undefined ? { price: Number(updates.price) } : {}),
          ...(updates.depositFee !== undefined
            ? { depositFee: Number(updates.depositFee) }
            : {}),
          ...(updates.stockQuantity !== undefined
            ? { stockQuantity: Number(updates.stockQuantity) }
            : {}),
          ...(updates.image !== undefined ? { image: updates.image.trim() } : {}),
          ...(updates.isActive !== undefined ? { isActive: updates.isActive } : {}),
        },
      });
      return {
        id: updated.id,
        name: updated.name,
        type: updated.type as ProductType,
        description: updated.description || "",
        price: updated.price,
        depositFee: updated.depositFee,
        stockQuantity: updated.stockQuantity,
        image: updated.image || undefined,
        isActive: updated.isActive,
        unit:
          updates.unit ||
          (updated.type === "REFILLABLE_BOTTLE"
            ? "bottle"
            : updated.type === "BULK_SUPPLY"
            ? "1,000L"
            : "pack"),
        createdAt: updated.createdAt.toISOString(),
      };
    } catch {
      // Fallback to memory
    }
  }

  const existing = memoryProducts.get(id);
  if (!existing) return null;
  const merged: StoredProduct = {
    ...existing,
    ...updates,
    price: updates.price !== undefined ? Number(updates.price) : existing.price,
    depositFee:
      updates.depositFee !== undefined
        ? Number(updates.depositFee)
        : existing.depositFee,
    stockQuantity:
      updates.stockQuantity !== undefined
        ? Number(updates.stockQuantity)
        : existing.stockQuantity,
  };
  memoryProducts.set(id, merged);
  return merged;
}

export async function deleteProductRecord(id: string): Promise<boolean> {
  const dbOnline = await isDatabaseConnected();
  if (dbOnline) {
    try {
      await prisma.product.delete({ where: { id } });
      memoryProducts.delete(id);
      return true;
    } catch {
      // Fallback to memory
    }
  }

  return memoryProducts.delete(id);
}


export function resetProductStore() {
  memoryProducts.clear();
}
