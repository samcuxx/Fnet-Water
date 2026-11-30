import { recordSmsDispatch } from "@/lib/notification-store";

/**
 * mNotify Ghana SMS & OTP Service (v2.0)
 * Handles instant OTP routing (sms_type: "otp" with direct fallback),
 * Customer order/delivery/payment alerts, Driver dispatch alerts,
 * Agent onboarding/commission alerts, and Manager/Admin operational alerts.
 */

const MNOTIFY_API_KEY = process.env.MNOTIFY_API_KEY || "EpyJqPefIbrTOBWOfr5ifgQXn";
const MNOTIFY_SENDER_ID = (process.env.MNOTIFY_SENDER_ID || "Fnet").trim();

export interface SendSmsResponse {
  status: "success" | "error";
  message: string;
  code?: string;
  data?: unknown;
}

/**
 * Normalizes phone numbers to standard Ghanaian format (0XXXXXXXXX)
 */
export function normalizeGhanaPhone(phone: string): string {
  let cleaned = phone.replace(/[\s\-\(\)]/g, "").replace(/[^\d+]/g, "");
  if (cleaned.startsWith("+")) {
    cleaned = cleaned.slice(1);
  }
  if (cleaned.startsWith("233")) {
    return "0" + cleaned.slice(3);
  }
  if (cleaned.startsWith("0")) {
    return cleaned;
  }
  if (/^[235][0-9]{8}$/.test(cleaned)) {
    return "0" + cleaned;
  }
  return cleaned;
}

export function isValidGhanaPhone(phone: string): boolean {
  const normalized = normalizeGhanaPhone(phone);
  return /^0[0-9]{9}$/.test(normalized);
}

/**
 * Generates a random 5-digit numeric OTP
 */
export function generateOtp(): string {
  return Math.floor(10000 + Math.random() * 90000).toString();
}

/**
 * Sends an SMS message via mNotify Ghana API v2.0
 */
export async function sendSms(
  to: string | string[],
  message: string,
  options?: { isOtp?: boolean }
): Promise<SendSmsResponse> {
  const rawList = Array.isArray(to) ? to : [to];
  const recipients = rawList
    .map(normalizeGhanaPhone)
    .filter((p) => isValidGhanaPhone(p));

  if (recipients.length === 0) {
    console.warn("[mNotify SMS] Invalid recipient phone number(s):", to);
    return {
      status: "error",
      message: "Invalid Ghanaian phone number format. Expected 0XXXXXXXXX.",
    };
  }

  const sender = MNOTIFY_SENDER_ID.slice(0, 11) || "Fnet";

  console.log(
    `[mNotify SMS] To: ${recipients.join(", ")} | Sender: ${sender} | OTP: ${Boolean(options?.isOtp)}`
  );

  if (!MNOTIFY_API_KEY || MNOTIFY_API_KEY === "mock_key") {
    console.log("[mNotify SMS] Mock mode: SMS simulated successfully.");
    return { status: "success", message: "Mock SMS dispatched successfully." };
  }

  try {
    const endpoint = `https://api.mnotify.com/api/sms/quick?key=${encodeURIComponent(
      MNOTIFY_API_KEY
    )}`;

    const payload: Record<string, unknown> = {
      recipient: recipients,
      sender,
      message,
      is_schedule: false,
      schedule_date: "",
    };

    if (options?.isOtp) {
      payload.sms_type = "otp";
    }

    let response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(payload),
      cache: "no-store",
    });

    let data = await response.json().catch(() => null);

    // If OTP route fails because sender ID is not yet marked for OTP, fallback cleanly to standard fast route
    if (
      options?.isOtp &&
      (!response.ok || (data && data.status === "error"))
    ) {
      const errText = String(data?.message || data?.error || "").toLowerCase();
      if (
        errText.includes("otp") ||
        errText.includes("not registered") ||
        errText.includes("sender")
      ) {
        console.warn("[mNotify SMS] OTP route fallback to standard SMS:", errText);
        delete payload.sms_type;
        response = await fetch(endpoint, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify(payload),
          cache: "no-store",
        });
        data = await response.json().catch(() => null);
      }
    }

    const codeStr = data?.code !== undefined ? String(data.code) : "";
    const isSuccess =
      response.ok &&
      data &&
      (data.status === "success" || codeStr === "2000" || codeStr === "1000");

    if (isSuccess) {
      return {
        status: "success",
        code: codeStr || "2000",
        message: data.message || "SMS dispatched successfully",
        data,
      };
    }

    console.warn("[mNotify SMS] API returned non-success response:", data);
    return {
      status: "error",
      code: codeStr || String(response.status),
      message: data?.message || data?.error || "Failed to dispatch SMS",
      data,
    };
  } catch (error) {
    console.error("[mNotify SMS] Network or API error:", error);
    return {
      status: "error",
      message:
        error instanceof Error ? error.message : "Unknown SMS dispatch error",
    };
  }
}

async function dispatchAndLog(
  phone: string,
  message: string,
  category: string,
  options?: { isOtp?: boolean }
): Promise<SendSmsResponse> {
  const res = await sendSms(phone, message, options);
  recordSmsDispatch(
    normalizeGhanaPhone(phone),
    message,
    category,
    res.status === "success" ? "DELIVERED" : "FAILED"
  );
  return res;
}

// ============================================================================
// 1. OTP & ACCOUNT ONBOARDING SMS
// ============================================================================

export async function sendOtpSms(
  phone: string,
  otpCode: string
): Promise<SendSmsResponse> {
  const message = `Your FNet Water Hub verification code is: ${otpCode}. Valid for 10 minutes. Do not share this code.`;
  return dispatchAndLog(phone, message, "OTP_VERIFICATION", { isOtp: true });
}

export async function sendCustomerWelcomeSms(
  phone: string,
  customerName: string
): Promise<SendSmsResponse> {
  const firstName = customerName.trim().split(" ")[0] || "Customer";
  const message = `Welcome to FNet Water Hub, ${firstName}! Your account is active. Order 18.9L refills, track deliveries & manage dispensers easily.`;
  return dispatchAndLog(phone, message, "CUSTOMER_WELCOME");
}

// ============================================================================
// 2. CUSTOMER ORDER, PAYMENT & DELIVERY SMS
// ============================================================================

export async function sendOrderConfirmationSms(
  phone: string,
  orderNumber: string,
  totalAmount: number,
  deliveryAddress?: string
): Promise<SendSmsResponse> {
  const addrBit = deliveryAddress ? ` Delivery: ${deliveryAddress}.` : "";
  const message = `FNet Water Hub: Order #${orderNumber} received! Total: GHS ${totalAmount.toFixed(
    2
  )}.${addrBit} We will notify you once confirmed.`;
  return dispatchAndLog(phone, message, "ORDER_CONFIRMATION");
}

export async function sendOrderConfirmedByStaffSms(
  phone: string,
  orderNumber: string,
  deliveryDate?: string
): Promise<SendSmsResponse> {
  const dateBit = deliveryDate ? ` Scheduled: ${deliveryDate}.` : "";
  const message = `FNet Water Hub: Good news! Order #${orderNumber} is CONFIRMED and being prepared for dispatch.${dateBit}`;
  return dispatchAndLog(phone, message, "ORDER_CONFIRMED");
}

export async function sendDriverAssignedCustomerSms(
  customerPhone: string,
  orderNumber: string,
  driverName: string,
  driverPhone?: string,
  vanNumber?: string
): Promise<SendSmsResponse> {
  const vanBit = vanNumber ? ` (${vanNumber})` : "";
  const phoneBit = driverPhone ? ` Tel: ${driverPhone}.` : "";
  const message = `FNet Water Hub: Driver ${driverName}${vanBit} has been assigned to Order #${orderNumber}.${phoneBit} You will be notified when en route.`;
  return dispatchAndLog(customerPhone, message, "DRIVER_ASSIGNED_CUSTOMER");
}

export async function sendDriverDispatchSms(
  customerPhone: string,
  driverName: string,
  orderNumber: string
): Promise<SendSmsResponse> {
  const message = `FNet Water Hub: Driver ${driverName} is on the way with your water delivery for Order #${orderNumber}. Please keep empties ready.`;
  return dispatchAndLog(customerPhone, message, "DELIVERY_DISPATCH");
}

export async function sendDeliveryCompletedSms(
  customerPhone: string,
  orderNumber: string,
  bottlesDelivered: number
): Promise<SendSmsResponse> {
  const message = `FNet Water Hub: Order #${orderNumber} delivered! ${bottlesDelivered} bottle(s) handed over. Thank you for choosing pure hydration.`;
  return dispatchAndLog(customerPhone, message, "DELIVERY_COMPLETED");
}

export async function sendPaymentReceivedSms(
  customerPhone: string,
  amountGHS: number,
  reference: string,
  purpose: string = "Order Payment"
): Promise<SendSmsResponse> {
  const message = `FNet Water Hub: Payment of GHS ${amountGHS.toFixed(
    2
  )} received for ${purpose}. Ref: ${reference}. Thank you!`;
  return dispatchAndLog(customerPhone, message, "PAYMENT_CONFIRMED");
}

export async function sendDispenserApplicationSms(
  customerPhone: string,
  modelName: string,
  planType: string
): Promise<SendSmsResponse> {
  const message = `FNet Water Hub: Your ${modelName} (${planType}) request has been received! Our team will contact you shortly for installation.`;
  return dispatchAndLog(customerPhone, message, "DISPENSER_APPLICATION");
}

export async function sendRewardEarnedSms(
  customerPhone: string,
  customerName: string,
  freeBottleBalance: number
): Promise<SendSmsResponse> {
  const message = `FNet Water Hub: Congratulations ${customerName}! You earned a Free 18.9L Water Refill credit! Available balance: ${freeBottleBalance}.`;
  return dispatchAndLog(customerPhone, message, "REWARD_EARNED");
}

// ============================================================================
// 3. DRIVER SMS NOTIFICATIONS
// ============================================================================

export async function sendDriverAssignedSms(
  driverPhone: string,
  orderNumber: string,
  deliveryAddress: string
): Promise<SendSmsResponse> {
  const message = `FNet Water Hub: New delivery assigned for Order #${orderNumber} at ${deliveryAddress}. Please check your Driver Stops queue.`;
  return dispatchAndLog(driverPhone, message, "DRIVER_ASSIGNMENT");
}

export async function sendDriverAssignmentDetailSms(
  driverPhone: string,
  driverName: string,
  orderNumber: string,
  customerName: string,
  customerPhone: string,
  deliveryAddress: string,
  bottlesCount: number,
  cashToCollect: number
): Promise<SendSmsResponse> {
  const cashText =
    cashToCollect > 0 ? `Collect GHS ${cashToCollect.toFixed(2)} COD` : "Prepaid";
  const message = `FNet Dispatch (${driverName}): Order #${orderNumber} assigned. Customer: ${customerName} (${customerPhone}). Dropoff: ${deliveryAddress}. Qty: ${bottlesCount} bottle(s). ${cashText}.`;
  return dispatchAndLog(driverPhone, message, "DRIVER_ASSIGNMENT");
}

export async function sendDriverAccountCreatedSms(
  driverPhone: string,
  driverName: string,
  vanNumber?: string
): Promise<SendSmsResponse> {
  const vanBit = vanNumber ? ` Assigned Vehicle: ${vanNumber}.` : "";
  const message = `Welcome to FNet Water Hub, ${driverName}! Your Driver account is ready.${vanBit} Sign in on the Fnet Water app to view your stops.`;
  return dispatchAndLog(driverPhone, message, "DRIVER_ONBOARDED");
}

// ============================================================================
// 4. AGENT SMS NOTIFICATIONS
// ============================================================================

export async function sendAgentCustomerOnboardedSms(
  agentPhone: string,
  agentName: string,
  customerName: string
): Promise<SendSmsResponse> {
  const message = `FNet Agent (${agentName}): ${customerName} has been onboarded under your referral code! You earn commission on every refill.`;
  return dispatchAndLog(agentPhone, message, "AGENT_ONBOARDED_CUSTOMER");
}

export async function sendAgentCommissionSms(
  agentPhone: string,
  customerName: string,
  commissionGHS: number,
  orderNumber: string
): Promise<SendSmsResponse> {
  const message = `FNet Commission: You earned GHS ${commissionGHS.toFixed(
    2
  )} from ${customerName}'s refill (Order #${orderNumber})!`;
  return dispatchAndLog(agentPhone, message, "AGENT_COMMISSION");
}

// ============================================================================
// 5. MANAGER & ADMIN OPERATIONAL ALERTS
// ============================================================================

export async function sendManagerNewOrderSms(
  managerPhone: string,
  orderNumber: string,
  customerName: string,
  totalAmount: number
): Promise<SendSmsResponse> {
  const message = `FNet Ops: New Order #${orderNumber} from ${customerName} (GHS ${totalAmount.toFixed(
    2
  )}). Assign a driver in the dispatch queue.`;
  return dispatchAndLog(managerPhone, message, "MANAGER_NEW_ORDER");
}

export async function sendLowInventoryAlertSms(
  managerPhone: string,
  bottleCount: number
): Promise<SendSmsResponse> {
  const message = `FNet Water Hub ALERT: Warehouse filled bottle inventory dropped to ${bottleCount} units. Please initiate bottling cycle.`;
  return dispatchAndLog(managerPhone, message, "INVENTORY_ALERT");
}

export async function sendTamperAlertSms(
  adminPhone: string,
  serialNumber: string,
  location: string
): Promise<SendSmsResponse> {
  const message = `FNet Water Hub ALERT: Dispenser #${serialNumber} reported a sensor tilt / tamper alert at ${location}. Immediate inspection recommended.`;
  return dispatchAndLog(adminPhone, message, "TAMPER_ALERT");
}
