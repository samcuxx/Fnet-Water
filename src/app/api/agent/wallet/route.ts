import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import {
  getAgentWalletSummary,
  requestAgentWithdrawal,
} from "@/lib/wallet-store";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    const agentId = (session?.user as { id?: string })?.id || "usr_agent_001";
    const wallet = await getAgentWalletSummary(agentId);
    return NextResponse.json({ success: true, wallet });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Failed to load agent wallet.",
      },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    const agentId = (session?.user as { id?: string })?.id || "usr_agent_001";
    const agentName = session?.user?.name || "Agent";

    const body = await request.json().catch(() => null);
    if (!body) {
      return NextResponse.json(
        { success: false, error: "Invalid request payload." },
        { status: 400 }
      );
    }

    const result = await requestAgentWithdrawal(agentId, agentName, {
      amount: Number(body.amount),
      channel: body.channel === "Bank" ? "Bank" : "MoMo",
      network: body.network,
      accountNumber: body.accountNumber,
      accountName: body.accountName,
      notes: body.notes,
    });

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error || "Withdrawal request failed." },
        { status: 400 }
      );
    }

    const wallet = await getAgentWalletSummary(agentId);
    return NextResponse.json({
      success: true,
      message: `Withdrawal request ${result.withdrawal?.reference} submitted for approval.`,
      withdrawal: result.withdrawal,
      wallet,
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Withdrawal request failed.",
      },
      { status: 500 }
    );
  }
}
