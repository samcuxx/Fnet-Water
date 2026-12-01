import { z } from "zod";
import { mobileError, mobileSuccess, verifyMobileAuth } from "@/lib/mobile-auth";
import {
  getDriverWalletSummary,
  submitDriverRemittance,
} from "@/lib/wallet-store";

export const dynamic = "force-dynamic";

const remittanceSchema = z.object({
  amount: z.coerce.number().positive("Handover amount must be greater than zero."),
  method: z.enum(["Cash at Depot", "MoMo", "Bank"]).default("Cash at Depot"),
  reference: z.string().optional(),
  notes: z.string().optional(),
});

export async function GET(request: Request) {
  try {
    const authResult = await verifyMobileAuth(request, ["DRIVER"]);
    if (!authResult.ok) return authResult.response;

    const wallet = await getDriverWalletSummary(authResult.user.id);
    return mobileSuccess({ wallet }, 200, "Driver wallet loaded.");
  } catch (error) {
    console.error("[Mobile API driver/wallet GET error]:", error);
    return mobileError("SERVER_ERROR", "Failed to load driver wallet.", 500);
  }
}

export async function POST(request: Request) {
  try {
    const authResult = await verifyMobileAuth(request, ["DRIVER"]);
    if (!authResult.ok) return authResult.response;

    const rawBody = await request.json().catch(() => null);
    if (!rawBody) {
      return mobileError("BAD_REQUEST", "Invalid JSON payload.", 400);
    }

    const parsed = remittanceSchema.safeParse(rawBody);
    if (!parsed.success) {
      return mobileError(
        "VALIDATION_ERROR",
        parsed.error.issues[0]?.message || "Invalid remittance payload.",
        422,
        parsed.error.issues
      );
    }

    const result = await submitDriverRemittance(
      authResult.user.id,
      authResult.dbUser.name,
      parsed.data
    );
    if (!result.success) {
      return mobileError("REMITTANCE_FAILED", result.error || "Remittance failed.", 400);
    }

    const wallet = await getDriverWalletSummary(authResult.user.id);
    return mobileSuccess(
      { remittance: result.remittance, wallet },
      201,
      `Remittance ${result.remittance?.reference} submitted for approval.`
    );
  } catch (error) {
    console.error("[Mobile API driver/wallet POST error]:", error);
    return mobileError("SERVER_ERROR", "Failed to submit cash remittance.", 500);
  }
}
