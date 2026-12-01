import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import {
  getDriverWalletSummary,
  submitDriverRemittance,
} from "@/lib/wallet-store";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    const driverId = (session?.user as { id?: string })?.id || "usr_driver_001";
    const wallet = await getDriverWalletSummary(driverId);
    return NextResponse.json({ success: true, wallet });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Failed to load driver wallet.",
      },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    const driverId = (session?.user as { id?: string })?.id || "usr_driver_001";
    const driverName = session?.user?.name || "Driver";

    const body = await request.json().catch(() => null);
    if (!body) {
      return NextResponse.json(
        { success: false, error: "Invalid request payload." },
        { status: 400 }
      );
    }

    const result = await submitDriverRemittance(driverId, driverName, {
      amount: Number(body.amount),
      method:
        body.method === "MoMo" || body.method === "Bank"
          ? body.method
          : "Cash at Depot",
      reference: body.reference,
      notes: body.notes,
    });

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error || "Remittance submission failed." },
        { status: 400 }
      );
    }

    const wallet = await getDriverWalletSummary(driverId);
    return NextResponse.json({
      success: true,
      message: `Cash remittance ${result.remittance?.reference} submitted for Manager/Admin approval.`,
      remittance: result.remittance,
      wallet,
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Remittance submission failed.",
      },
      { status: 500 }
    );
  }
}
