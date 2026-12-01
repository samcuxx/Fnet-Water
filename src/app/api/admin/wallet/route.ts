import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import {
  getAdminWalletAndApprovals,
  reviewAgentWithdrawal,
  reviewDriverRemittance,
} from "@/lib/wallet-store";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    const role = (session?.user as { role?: string } | undefined)?.role;
    if (!session?.user || (role !== "ADMIN" && role !== "MANAGER")) {
      return NextResponse.json(
        { success: false, message: "Unauthorized." },
        { status: 401 }
      );
    }

    const data = await getAdminWalletAndApprovals();
    return NextResponse.json({ success: true, ...data });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message: error instanceof Error ? error.message : "Failed to load wallet & approvals.",
      },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    const user = session?.user as { id?: string; name?: string; role?: string } | undefined;
    if (!user || (user.role !== "ADMIN" && user.role !== "MANAGER")) {
      return NextResponse.json(
        { success: false, message: "Unauthorized." },
        { status: 401 }
      );
    }

    const body = await request.json().catch(() => null);
    if (!body?.type || !body?.id || (body.action !== "APPROVE" && body.action !== "REJECT")) {
      return NextResponse.json(
        { success: false, message: "Valid type, id, and action (APPROVE/REJECT) are required." },
        { status: 400 }
      );
    }

    const reviewer = {
      action: body.action as "APPROVE" | "REJECT",
      reviewerId: user.id || "usr_admin_001",
      reviewerName: user.name || user.role || "Reviewer",
      reviewerRole: user.role || "ADMIN",
      note: body.note,
    };

    const result =
      body.type === "DRIVER_REMITTANCE"
        ? await reviewDriverRemittance(body.id, reviewer)
        : await reviewAgentWithdrawal(body.id, reviewer);

    if (!result.success) {
      return NextResponse.json(
        { success: false, message: result.error || "Action failed." },
        { status: 400 }
      );
    }

    const data = await getAdminWalletAndApprovals();
    return NextResponse.json({
      success: true,
      message:
        body.type === "DRIVER_REMITTANCE"
          ? `Driver cash remittance ${body.action === "APPROVE" ? "approved & credited to Admin Wallet" : "rejected"}.`
          : `Agent withdrawal ${body.action === "APPROVE" ? "approved" : "rejected"}.`,
      ...data,
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message: error instanceof Error ? error.message : "Failed to process approval.",
      },
      { status: 500 }
    );
  }
}
