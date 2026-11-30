import { prisma } from "@/lib/prisma";
import { isDatabaseConnected, resetUsersExceptAdmin } from "@/lib/auth-store";
import { resetCustomerStore } from "@/lib/customer-store";
import { resetOrderStore } from "@/lib/order-store";
import { resetDispatchStore } from "@/lib/dispatch-store";
import { resetTransactionStore } from "@/lib/transaction-store";
import { resetDispenserStore } from "@/lib/dispenser-store";
import { resetInventoryStore } from "@/lib/inventory-store";
import { resetNotificationStore } from "@/lib/notification-store";
import { resetReferralStore } from "@/lib/referral-store";
import { resetAgentStore } from "@/lib/agent-store";
import { resetProductStore } from "@/lib/product-store";
import { resetDeviceStore } from "@/lib/device-store";

export type SystemResetMode = "WIPE_TRANSACTIONS" | "WIPE_ALL";

export interface SystemResetResult {
  success: boolean;
  mode: SystemResetMode;
  databaseSynced: boolean;
  preservedAdminEmail?: string;
  clearedAt: string;
}

export async function executeSystemReset(params: {
  mode: SystemResetMode;
  currentAdminId?: string;
  currentAdminEmail?: string;
  clearCatalog?: boolean;
}): Promise<SystemResetResult> {
  const { mode, currentAdminId, currentAdminEmail, clearCatalog = false } = params;
  const dbOnline = await isDatabaseConnected();
  let databaseSynced = false;

  if (dbOnline) {
    try {
      await prisma.$transaction(async (tx) => {
        // 1. Always clear transactional records (including dispenser plans/installments)
        await tx.orderItem.deleteMany({});
        await tx.bottleExchange.deleteMany({});
        await tx.delivery.deleteMany({});
        await tx.paymentTransaction.deleteMany({});
        await tx.dispenserPayment.deleteMany({});
        await tx.dispenserPlan.deleteMany({});
        await tx.dispenser.deleteMany({});
        await tx.order.deleteMany({});
        await tx.referral.deleteMany({});
        await tx.notification.deleteMany({});
        await tx.auditLog.deleteMany({});

        if (mode === "WIPE_ALL") {
          // 2. Full system wipe: clear customer profiles, stock, tokens & non-admin users
          await tx.bottleInventory.deleteMany({});
          await tx.deliveryAddress.deleteMany({});
          await tx.customerProfile.deleteMany({});
          await tx.devicePushToken.deleteMany({});
          await tx.otpVerification.deleteMany({});

          if (clearCatalog) {
            await tx.product.deleteMany({});
          }

          // Preserve ONLY the currently signed-in System Admin
          if (currentAdminId) {
            await tx.user.deleteMany({
              where: { id: { not: currentAdminId } },
            });
          } else if (currentAdminEmail) {
            await tx.user.deleteMany({
              where: {
                email: {
                  not: currentAdminEmail.trim().toLowerCase(),
                },
              },
            });
          }
        }
      });
      databaseSynced = true;
    } catch (err) {
      console.error("[SystemReset] Database wipe error:", err);
      throw new Error(
        err instanceof Error
          ? `Database reset failed: ${err.message}`
          : "Database reset failed."
      );
    }
  }

  // Always clear matching in-memory caches as well
  resetOrderStore();
  resetDispatchStore(mode !== "WIPE_ALL");
  resetTransactionStore();
  resetNotificationStore();
  resetReferralStore();
  resetInventoryStore(mode === "WIPE_ALL" ? "ALL" : "TRANSACTIONS");
  resetDispenserStore(mode === "WIPE_ALL" ? "ALL" : "TRANSACTIONS", clearCatalog);

  if (mode === "WIPE_ALL") {
    resetCustomerStore();
    resetAgentStore();
    resetDeviceStore();
    if (clearCatalog) {
      resetProductStore();
    }
    resetUsersExceptAdmin(currentAdminId, currentAdminEmail);
  }

  return {
    success: true,
    mode,
    databaseSynced,
    preservedAdminEmail: currentAdminEmail,
    clearedAt: new Date().toISOString(),
  };
}
