import { mobileSuccess } from "@/lib/mobile-auth";
import { NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY } from "@/lib/paystack";
import { getSystemSettings } from "@/lib/settings-store";

export const dynamic = "force-dynamic";

export async function GET() {
  const settings = getSystemSettings();

  return mobileSuccess(
    {
      appName: "F Net Water Hub",
      environment: process.env.NODE_ENV || "development",
      maintenanceMode: false,
      minSupportedVersion: "1.0.0",
      latestVersion: "1.0.0",
      supportHotline: "0244950505",
      supportWhatsApp: "0550222888",
      supportEmail: "support@fnetwater.com",
      webPortalUrl: process.env.NEXTAUTH_URL || "http://localhost:3000",
      paystackPublicKey: NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY,
      pricing: {
        currency: "GHS",
        currencySymbol: "GH₵",
        refillPrice: 25.0,
        nonRefillPrice: 105.0,
        bottleDepositFee: 80.0,
        deliveryFee: settings.standardDeliveryFeeGHS,
        freeDeliverySubtotal: 100.0,
        freeDeliveryBottleCount: settings.freeDeliveryMinBottles,
        freeBottleDiscount: 25.0,
        freeBottleReferralThreshold: settings.referralsPerReward,
        freeBottlesPerReward: settings.freeBottlesPerReward,
        rewardProductLabel: settings.rewardProductLabel,
        agentCommissionPerRefill: settings.agentCommissionPerRefillGHS,
        lowStockAlertThreshold: settings.lowStockAlertThreshold,
      },
      features: {
        rentToOwnEnabled: true,
        referralProgramEnabled: true,
        offlineSyncEnabled: true,
        biometricLoginEnabled: true,
      },
    },
    200,
    "App configuration retrieved successfully."
  );
}
