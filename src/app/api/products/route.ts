import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import {
  getActiveProducts,
  getAllProducts,
  createProductRecord,
  updateProductRecord,
  deleteProductRecord,
  ProductType,
} from "@/lib/product-store";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const includeAll = searchParams.get("all") === "true";

    const products = includeAll
      ? await getAllProducts()
      : await getActiveProducts();

    return NextResponse.json({
      success: true,
      products,
      total: products.length,
    });
  } catch (error) {
    console.error("[Products GET Error]:", error);
    return NextResponse.json(
      { success: false, message: "Failed to load water products catalog." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    const role = (session?.user as { role?: string } | undefined)?.role;
    if (!session?.user || (role !== "ADMIN" && role !== "MANAGER")) {
      return NextResponse.json(
        { success: false, message: "Unauthorized." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { name, type, description, price, depositFee, stockQuantity, unit, image } = body;

    if (!name?.trim() || price === undefined || Number(price) < 0) {
      return NextResponse.json(
        { success: false, message: "Product name and valid price are required." },
        { status: 400 }
      );
    }

    const validType: ProductType =
      type === "REFILLABLE_BOTTLE" || type === "BULK_SUPPLY"
        ? type
        : "TAKEAWAY_BOTTLE";

    const product = await createProductRecord({
      name,
      type: validType,
      description,
      price: Number(price),
      depositFee: Number(depositFee ?? 0),
      stockQuantity: Number(stockQuantity ?? 100),
      unit,
      image,
    });

    return NextResponse.json({
      success: true,
      message: "Product created successfully.",
      product,
    });
  } catch (error) {
    console.error("[Products POST Error]:", error);
    return NextResponse.json(
      { success: false, message: "Failed to create product." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    const role = (session?.user as { role?: string } | undefined)?.role;
    if (!session?.user || (role !== "ADMIN" && role !== "MANAGER")) {
      return NextResponse.json(
        { success: false, message: "Unauthorized." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { id, ...updates } = body;
    if (!id) {
      return NextResponse.json(
        { success: false, message: "Product ID is required." },
        { status: 400 }
      );
    }

    const product = await updateProductRecord(id, updates);
    if (!product) {
      return NextResponse.json(
        { success: false, message: "Product not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Product updated successfully.",
      product,
    });
  } catch (error) {
    console.error("[Products PATCH Error]:", error);
    return NextResponse.json(
      { success: false, message: "Failed to update product." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    const role = (session?.user as { role?: string } | undefined)?.role;
    if (!session?.user || (role !== "ADMIN" && role !== "MANAGER")) {
      return NextResponse.json(
        { success: false, message: "Unauthorized." },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json(
        { success: false, message: "Product ID is required." },
        { status: 400 }
      );
    }

    const deleted = await deleteProductRecord(id);
    if (!deleted) {
      return NextResponse.json(
        { success: false, message: "Product not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Product deleted.",
    });
  } catch (error) {
    console.error("[Products DELETE Error]:", error);
    return NextResponse.json(
      { success: false, message: "Failed to delete product." },
      { status: 500 }
    );
  }
}
