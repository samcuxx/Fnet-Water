import { z } from "zod";
import { mobileError, mobileSuccess, verifyMobileAuth } from "@/lib/mobile-auth";
import {
  getAgentWalletSummary,
  requestAgentWithdrawal,
} from "@/lib/wallet-store";

export const dynamic = "force-dynamic";

const withdrawalSchema = z.object({
  amount: z.coerce.number().positive("Withdrawal amount must be greater than zero."),
  channel: z.enum(["MoMo", "Bank"]).default("MoMo"),
  network: z.string().optional(),
  accountNumber: z.string().min(4, "Account or MoMo number is required."),
  accountName: z.string().min(2, "Account name is required."),
  notes: z.string().optional(),
});

export async function GET(request: Request) {
  try {
    const authResult = await verifyMobileAuth(request, ["AGENT"]);
    if (!authResult.ok) return authResult.response;

    const wallet = await getAgentWalletSummary(authResult.user.id);
    return mobileSuccess({ wallet }, 200, "Agent wallet loaded.");
  } catch (error) {
    console.error("[Mobile API agent/wallet GET error]:", error);
    return mobileError("SERVER_ERROR", "Failed to load agent wallet.", 500);
  }
}

export async function POST(request: Request) {
  try {
    const authResult = await verifyMobileAuth(request, ["AGENT"]);
    if (!authResult.ok) return authResult.response;

    const rawBody = await request.json().catch(() => null);
    if (!rawBody) {
      return mobileError("BAD_REQUEST", "Invalid JSON payload.", 400);
    }

    const parsed = withdrawalSchema.safeParse(rawBody);
    if (!parsed.success) {
      return mobileError(
        "VALIDATION_ERROR",
        parsed.error.issues[0]?.message || "Invalid withdrawal request.",
        422,
        parsed.error.issues
      );
    }

    const result = await requestAgentWithdrawal(
      authResult.user.id,
      authResult.dbUser.name,
      parsed.data
    );
    if (!result.success) {
      return mobileError("WITHDRAWAL_FAILED", result.error || "Withdrawal failed.", 400);
    }

    const wallet = await getAgentWalletSummary(authResult.user.id);
    return mobileSuccess(
      { withdrawal: result.withdrawal, wallet },
      201,
      `Withdrawal request ${result.withdrawal?.reference} submitted for approval.`
    );
  } catch (error) {
    console.error("[Mobile API agent/wallet POST error]:", error);
    return mobileError("SERVER_ERROR", "Failed to submit withdrawal request.", 500);
  }
}
