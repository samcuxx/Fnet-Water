import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { createAgentQuickRefillOrder } from "@/lib/agent-store";

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    const agentId = (session?.user as { id?: string })?.id || "usr_agent_001";

    const body = await request.json().catch(() => null);
    if (!body?.zoneCustomerId) {
      return NextResponse.json(
        { success: false, error: "Customer ID is required." },
        { status: 400 }
      );
    }

    const result = await createAgentQuickRefillOrder(agentId, {
      zoneCustomerId: body.zoneCustomerId,
      quantity: Math.max(1, Number(body.quantity || 1)),
      hasEmptyBottleExchange: body.hasEmptyBottleExchange !== false,
      deliverySlot: body.deliverySlot || "Morning (8am - 12pm)",
      deliveryInstructions: body.deliveryInstructions,
      paymentSource: body.paymentSource === "AGENT_WALLET" ? "AGENT_WALLET" : "COD",
    });

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error || "Failed to place order." },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      message: `Order ${result.order?.orderNumber} placed${body.paymentSource === "AGENT_WALLET" ? " & paid from Agent Wallet" : ""}.`,
      order: result.order,
      customer: result.customer,
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Failed to create order.",
      },
      { status: 500 }
    );
  }
}
