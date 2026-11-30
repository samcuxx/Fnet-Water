import { z } from "zod";
import { getCustomerAddresses } from "@/lib/customer-store";
import { applyForDispenserPlan } from "@/lib/dispenser-store";
import { mobileError, mobileSuccess, verifyMobileAuth } from "@/lib/mobile-auth";

const applySchema = z.object({
  modelName: z.string().min(2, "Dispenser model is required."),
  deliveryAddressText: z.string().optional(),
  deliveryAddressId: z.string().optional(),
  paymentMethod: z.enum(["MOBILE_MONEY", "CARD"]).default("MOBILE_MONEY"),
  momoNetwork: z.enum(["MTN", "TELECEL", "AT"]).optional(),
  momoPhone: z.string().optional(),
});

export async function POST(request: Request) {
  try {
    const authResult = await verifyMobileAuth(request, ["CUSTOMER"]);
    if (!authResult.ok) return authResult.response;

    const rawBody = await request.json().catch(() => null);
    if (!rawBody) {
      return mobileError("BAD_REQUEST", "Invalid JSON payload.", 400);
    }

    const parsed = applySchema.safeParse(rawBody);
    if (!parsed.success) {
      return mobileError(
        "VALIDATION_ERROR",
        parsed.error.issues[0]?.message || "Invalid dispenser application.",
        422,
        parsed.error.issues
      );
    }

    let resolvedAddress = (parsed.data.deliveryAddressText || "").trim();
    if (resolvedAddress.length < 3 && parsed.data.deliveryAddressId) {
      const addresses = await getCustomerAddresses(authResult.user.id);
      const matched = addresses.find((a) => a.id === parsed.data.deliveryAddressId);
      if (matched) {
        resolvedAddress = matched.digitalAddress
          ? `${matched.areaName} (${matched.digitalAddress})`
          : matched.areaName;
      }
    }

    if (resolvedAddress.length < 3) {
      return mobileError(
        "VALIDATION_ERROR",
        "Please select or enter an installation address.",
        422
      );
    }

    const plan = await applyForDispenserPlan(authResult.user.id, {
      ...parsed.data,
      deliveryAddressText: resolvedAddress,
    });
    return mobileSuccess(
      { plan },
      201,
      "Dispenser rent-to-own plan activated successfully."
    );
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Failed to apply for dispenser.";
    return mobileError("DISPENSER_APPLY_ERROR", msg, 400);
  }
}
