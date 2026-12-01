import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { registerNewUser, storeOtp } from "@/lib/auth-store";
import { createCustomerOrder } from "@/lib/order-store";
import { recordTransaction } from "@/lib/transaction-store";
import { applyForDispenserPlan } from "@/lib/dispenser-store";
import { createNotification, recordSmsDispatch } from "@/lib/notification-store";
import { recordReferralSignup } from "@/lib/referral-store";
import { adjustStock } from "@/lib/inventory-store";

const AREAS = [
  "East Legon, Accra",
  "Airport Residential, Accra",
  "Cantonments, Accra",
  "Osu Oxford Street, Accra",
  "Tema Community 11",
  "Spintex Road, Accra",
  "Dansoman, Accra",
  "Labone, Accra",
  "Dzorwulu, Accra",
  "Achimota, Accra",
];

const FIRST_NAMES = ["Kofi", "Ama", "Kwame", "Abena", "Yaw", "Akosua", "Kwesi", "Efua", "Kojo", "Adwoa"];
const LAST_NAMES = ["Boateng", "Mensah", "Asante", "Osei", "Appiah", "Frimpong", "Owusu", "Darko", "Agyeman", "Tetteh"];

export async function POST(request: Request) {
  try {
    if (process.env.NODE_ENV === "production") {
      const session = await getServerSession(authOptions);
      if (!session?.user || session.user.role !== "ADMIN") {
        return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
      }
    }

    const body = await request.json().catch(() => ({}));
    const count = Math.min(Math.max(Number(body?.count) || 500, 10), 1000);
    const stamp = Date.now().toString().slice(-5);

    const createdCustomers: Array<{ id: string; name: string; phone: string }> = [];

    for (let start = 0; start < count; start += 50) {
      const batchSize = Math.min(50, count - start);
      const batch = await Promise.all(
        Array.from({ length: batchSize }, (_, offset) => {
          const i = start + offset;
          const name = `${FIRST_NAMES[i % 10]} ${LAST_NAMES[Math.floor(i / 10) % 10]} #${i + 1}`;
          const phone = `024${stamp.slice(0, 1)}${String(100000 + i).slice(-6)}`;
          return registerNewUser({
            name,
            email: `stress_${stamp}_${i + 1}@fnetwater.com`,
            phone,
            password: "customer123",
            role: "CUSTOMER",
            deliveryArea: AREAS[i % AREAS.length],
          });
        })
      );
      for (const u of batch) {
        createdCustomers.push({ id: u.id, name: u.name, phone: u.phone });
      }
    }

    for (let i = 0; i < count; i++) {
      const cust = createdCustomers[i % createdCustomers.length];
      const area = AREAS[i % AREAS.length];
      const qty = (i % 4) + 1;
      const amount = qty * 25;

      const ord = await createCustomerOrder({
        userId: cust.id,
        customerName: cust.name,
        customerPhone: cust.phone,
        deliveryAddressId: `addr_stress_${i + 1}`,
        deliveryAddressText: area,
        deliveryDigitalAddress: `GA-${String(100 + (i % 899))}-${String(1000 + i)}`,
        deliveryDate: new Date().toISOString().split("T")[0],
        deliverySlot: i % 2 === 0 ? "Morning (8am - 12pm)" : "Afternoon (12pm - 4pm)",
        paymentMethod: i % 3 === 0 ? "CASH_ON_DELIVERY" : "MOBILE_MONEY",
        items: [{ productId: "prod_19l_refill", quantity: qty }],
        hasEmptyBottleExchange: true,
        redeemFreeRefill: false,
      });

      await recordTransaction({
        reference: `STRESS-${stamp}-${i + 1}`,
        orderId: ord.id,
        orderNumber: ord.orderNumber,
        customerProfileId: cust.id,
        customerName: cust.name,
        customerPhone: cust.phone,
        amount,
        channel: i % 2 === 0 ? "MTN_MOMO" : "TELECEL_CASH",
        type: "WATER_ORDER",
        status: i % 5 === 0 ? "UNPAID" : "PAID",
      });

      await applyForDispenserPlan(cust.id, {
        modelName: i % 2 === 0 ? "Aquamaster Pro Hot/Cold" : "HydroPure Floor Standing",
        deliveryAddressText: area,
        paymentMethod: "MOBILE_MONEY",
      }).catch(() => {});

      await createNotification({
        userId: cust.id,
        role: "CUSTOMER",
        title: `Order #${ord.orderNumber}`,
        message: `Stress test notification #${i + 1} for ${cust.name}.`,
        type: "ORDER",
      });

      recordSmsDispatch(
        cust.phone,
        `Fnet: Order #${ord.orderNumber} received, GHS ${amount.toFixed(2)}.`,
        "ORDER_CONFIRMATION",
        "DELIVERED"
      );

      await storeOtp(cust.phone, String(10000 + ((i * 37) % 89999)));

      await recordReferralSignup(cust.id, cust.name, cust.phone, "FNET-AGENT-01").catch(() => {});
    }

    await adjustStock({
      itemType: "FILLED_BOTTLES",
      action: "ADD",
      quantity: 500,
      reason: `Stress seed added ${count} records across all sections`,
      user: { name: "Stress Seeder", email: "admin@fnetwater.com" },
    });

    return NextResponse.json({
      success: true,
      seeded: count,
      sections: [
        "customers",
        "orders",
        "transactions",
        "dispensers",
        "notifications",
        "smsLogs",
        "otpCodes",
        "referrals",
      ],
    });
  } catch (err) {
    console.error("[stress-seed error]:", err);
    return NextResponse.json(
      { success: false, error: err instanceof Error ? err.message : "Stress seed failed" },
      { status: 500 }
    );
  }
}
