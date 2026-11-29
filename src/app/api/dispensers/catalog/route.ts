import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import {
  getDispenserCatalog,
  createDispenserCatalogModel,
  updateDispenserCatalogModel,
  deleteDispenserCatalogModel,
} from "@/lib/dispenser-store";

export const dynamic = "force-dynamic";

export async function GET() {
  const catalog = getDispenserCatalog();
  return NextResponse.json(
    { success: true, data: catalog },
    {
      headers: {
        "Cache-Control": "no-store, no-cache, must-revalidate",
      },
    }
  );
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
    const {
      name,
      tagline,
      totalCost,
      initialDeposit,
      monthlyDue,
      installmentsCount,
      image,
      features,
      specs,
    } = body;

    if (!name?.trim() || totalCost === undefined || Number(totalCost) <= 0) {
      return NextResponse.json(
        { success: false, message: "Model name and valid total cost are required." },
        { status: 400 }
      );
    }

    const model = createDispenserCatalogModel({
      name,
      tagline: tagline || "Smart pure water dispenser",
      totalCost: Number(totalCost),
      initialDeposit: Number(initialDeposit ?? 0),
      monthlyDue: monthlyDue !== undefined ? Number(monthlyDue) : undefined,
      installmentsCount: Number(installmentsCount ?? 10),
      image,
      features,
      specs,
    });

    return NextResponse.json({
      success: true,
      message: "Dispenser model added to customer catalog.",
      model,
    });
  } catch (error) {
    console.error("[Dispenser Catalog POST Error]:", error);
    return NextResponse.json(
      { success: false, message: "Failed to create dispenser model." },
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
        { success: false, message: "Model ID is required." },
        { status: 400 }
      );
    }

    const model = updateDispenserCatalogModel(id, updates);
    if (!model) {
      return NextResponse.json(
        { success: false, message: "Dispenser model not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Dispenser model updated.",
      model,
    });
  } catch (error) {
    console.error("[Dispenser Catalog PATCH Error]:", error);
    return NextResponse.json(
      { success: false, message: "Failed to update dispenser model." },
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
        { success: false, message: "Model ID is required." },
        { status: 400 }
      );
    }

    const deleted = deleteDispenserCatalogModel(id);
    if (!deleted) {
      return NextResponse.json(
        { success: false, message: "Dispenser model not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Dispenser model removed from catalog.",
    });
  } catch (error) {
    console.error("[Dispenser Catalog DELETE Error]:", error);
    return NextResponse.json(
      { success: false, message: "Failed to delete dispenser model." },
      { status: 500 }
    );
  }
}
