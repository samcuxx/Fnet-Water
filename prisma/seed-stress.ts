import {
  PrismaClient,
  UserRole,
  UserStatus,
  OrderStatus,
  PaymentStatus,
  PaymentMethod,
  DispenserStatus,
  AddressType,
  ProductType,
  NotificationType,
} from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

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

const FIRST_NAMES = [
  "Kofi",
  "Ama",
  "Kwame",
  "Abena",
  "Yaw",
  "Akosua",
  "Kwesi",
  "Efua",
  "Kojo",
  "Adwoa",
];

const LAST_NAMES = [
  "Boateng",
  "Mensah",
  "Asante",
  "Osei",
  "Appiah",
  "Frimpong",
  "Owusu",
  "Darko",
  "Agyeman",
  "Tetteh",
];

const ORDER_STATUSES: OrderStatus[] = [
  OrderStatus.PENDING,
  OrderStatus.ASSIGNED,
  OrderStatus.OUT_FOR_DELIVERY,
  OrderStatus.DELIVERED,
  OrderStatus.CANCELLED,
];

const CHANNELS = ["MTN_MOMO", "TELECEL_CASH", "AT_MONEY", "CARD", "CASH_ON_DELIVERY"];

const COUNT = 500;

async function main() {
  console.log(`Stress-seeding ${COUNT} records per section into PostgreSQL...`);

  const adminPass = await bcrypt.hash("admin123", 10);
  const userPass = await bcrypt.hash("customer123", 10);

  await prisma.notification.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.otpVerification.deleteMany();
  await prisma.bottleExchange.deleteMany();
  await prisma.delivery.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.paymentTransaction.deleteMany();
  await prisma.order.deleteMany();
  await prisma.dispenserPayment.deleteMany();
  await prisma.dispenserPlan.deleteMany();
  await prisma.dispenser.deleteMany();
  await prisma.deliveryAddress.deleteMany();
  await prisma.referral.deleteMany();
  await prisma.customerProfile.deleteMany();
  await prisma.devicePushToken.deleteMany();
  await prisma.user.deleteMany();
  await prisma.product.deleteMany();
  await prisma.bottleInventory.deleteMany();

  const admin = await prisma.user.create({
    data: {
      name: "Kwaku Frimpong (Admin)",
      email: "admin@fnetwater.com",
      phone: "0241000001",
      password: adminPass,
      role: UserRole.ADMIN,
      status: UserStatus.ACTIVE,
    },
  });

  await prisma.user.create({
    data: {
      name: "Emmanuel Mensah (Operations)",
      email: "manager@fnetwater.com",
      phone: "0241000002",
      password: adminPass,
      role: UserRole.MANAGER,
      status: UserStatus.ACTIVE,
    },
  });

  const drivers: Array<{ id: string }> = [];
  for (let i = 0; i < 15; i++) {
    const d = await prisma.user.create({
      data: {
        name: `${FIRST_NAMES[i % 10]} ${LAST_NAMES[(i + 2) % 10]} (Driver ${i + 1})`,
        email: i === 0 ? "driver@fnetwater.com" : `driver${i + 1}@fnetwater.com`,
        phone: `024200${String(i + 1).padStart(4, "0")}`,
        password: adminPass,
        role: UserRole.DRIVER,
        status: UserStatus.ACTIVE,
      },
    });
    drivers.push({ id: d.id });
  }

  const agents: Array<{ id: string }> = [];
  for (let i = 0; i < 15; i++) {
    const a = await prisma.user.create({
      data: {
        name: `${FIRST_NAMES[(i + 3) % 10]} ${LAST_NAMES[(i + 5) % 10]} (Agent ${i + 1})`,
        email: i === 0 ? "agent@fnetwater.com" : `agent${i + 1}@fnetwater.com`,
        phone: `024300${String(i + 1).padStart(4, "0")}`,
        password: adminPass,
        role: UserRole.AGENT,
        status: UserStatus.ACTIVE,
      },
    });
    agents.push({ id: a.id });
  }

  const refillProduct = await prisma.product.create({
    data: {
      name: "18.9L / 20L Refillable Water Bottle",
      description: "Purified 18.9L dispenser refill bottle",
      type: ProductType.REFILLABLE_BOTTLE,
      price: 25,
      depositFee: 80,
      stockQuantity: 1450,
      isActive: true,
    },
  });

  const newBottleProduct = await prisma.product.create({
    data: {
      name: "Take-Away Bottled Water (Pack of 24 x 500ml)",
      description: "Convenient shrink-wrapped pack of 500ml bottled water",
      type: ProductType.TAKEAWAY_BOTTLE,
      price: 35,
      depositFee: 0,
      stockQuantity: 850,
      isActive: true,
    },
  });

  await prisma.bottleInventory.create({
    data: {
      filledWarehouse: 1450,
      emptyWarehouse: 620,
      withCustomers: 1280,
      damaged: 18,
      lost: 6,
    },
  });

  const customerProfiles: Array<{
    id: string;
    userId: string;
    name: string;
    phone: string;
    addressId: string;
  }> = [];

  for (let i = 0; i < COUNT; i++) {
    const fname = FIRST_NAMES[i % FIRST_NAMES.length];
    const lname = LAST_NAMES[Math.floor(i / 10) % LAST_NAMES.length];
    const name = `${fname} ${lname} #${i + 1}`;
    const email = i === 0 ? "customer@fnetwater.com" : `customer${i + 1}@fnetwater.com`;
    const phone = `0244${String(100000 + i).slice(-6)}`;

    const user = await prisma.user.create({
      data: {
        name,
        email,
        phone,
        password: userPass,
        role: UserRole.CUSTOMER,
        status: UserStatus.ACTIVE,
        customerProfile: {
          create: {
            customerCode: `CUST-${1001 + i}`,
            referralCode: `FNW-${String(1000 + i)}`,
            bottlesHeld: (i % 6) + 1,
            freeBottleBalance: i % 5 === 0 ? 1 : 0,
          },
        },
      },
      include: { customerProfile: true },
    });

    const addr = await prisma.deliveryAddress.create({
      data: {
        customerProfileId: user.customerProfile!.id,
        category: i % 3 === 0 ? AddressType.OFFICE : AddressType.HOME,
        areaName: AREAS[i % AREAS.length],
        digitalAddress: `GA-${String(100 + (i % 899))}-${String(1000 + i)}`,
        gpsLatitude: 5.55 + (i % 10) * 0.01,
        gpsLongitude: -0.2 + (i % 10) * 0.01,
        isDefault: true,
      },
    });

    customerProfiles.push({
      id: user.customerProfile!.id,
      userId: user.id,
      name,
      phone,
      addressId: addr.id,
    });
  }

  const now = Date.now();
  for (let i = 0; i < COUNT; i++) {
    const cust = customerProfiles[i];
    const drv = drivers[i % drivers.length];
    const status = ORDER_STATUSES[i % ORDER_STATUSES.length];
    const qty = (i % 5) + 1;
    const isNew = i % 4 === 0;
    const unitPrice = isNew ? 35 : 25;
    const totalAmount = unitPrice * qty;
    const createdAt = new Date(now - i * 3600 * 1000);
    const orderNumber = `FN-${String(10001 + i)}`;
    const isPaid = status === OrderStatus.DELIVERED || i % 2 === 0;

    const order = await prisma.order.create({
      data: {
        orderNumber,
        customerProfileId: cust.id,
        deliveryAddressId: cust.addressId,
        status,
        paymentStatus: isPaid ? PaymentStatus.PAID : PaymentStatus.UNPAID,
        paymentMethod:
          i % 3 === 0 ? PaymentMethod.CASH_ON_DELIVERY : PaymentMethod.PAYSTACK_MOMO,
        subtotal: totalAmount,
        depositFee: 0,
        deliveryFee: 0,
        discountAmount: 0,
        totalAmount,
        deliveryDate: createdAt,
        deliverySlot: i % 2 === 0 ? "Morning (8am - 12pm)" : "Afternoon (1pm - 5pm)",
        createdAt,
        items: {
          create: [
            {
              productId: isNew ? newBottleProduct.id : refillProduct.id,
              quantity: qty,
              unitPrice,
              depositPrice: 0,
              totalPrice: totalAmount,
            },
          ],
        },
      },
    });

    const delivery = await prisma.delivery.create({
      data: {
        orderId: order.id,
        driverId: drv.id,
        status,
        assignedAt: createdAt,
        completedAt: status === OrderStatus.DELIVERED ? createdAt : undefined,
      },
    });

    if (status === OrderStatus.DELIVERED) {
      await prisma.bottleExchange.create({
        data: {
          deliveryId: delivery.id,
          driverId: drv.id,
          customerId: cust.id,
          filledDelivered: qty,
          emptyCollected: isNew ? 0 : qty,
          damagedCount: 0,
          lostCount: 0,
          cashCollected: 0,
        },
      });
    }

    await prisma.paymentTransaction.create({
      data: {
        orderId: order.id,
        customerProfileId: cust.id,
        reference: `PAY-${100001 + i}`,
        amount: totalAmount,
        currency: "GHS",
        channel: CHANNELS[i % CHANNELS.length],
        status: isPaid ? PaymentStatus.PAID : PaymentStatus.UNPAID,
        paidAt: isPaid ? createdAt : undefined,
        createdAt,
      },
    });
  }

  for (let i = 0; i < COUNT; i++) {
    const cust = customerProfiles[i];
    const isFullyPaid = i % 10 === 0;
    const dispenser = await prisma.dispenser.create({
      data: {
        serialNumber: `DSP-GH-${String(1000 + i)}`,
        modelName: i % 2 === 0 ? "Aquamaster Pro Hot/Cold" : "HydroPure Floor Standing",
        status: isFullyPaid
          ? DispenserStatus.INSTALLED_OWNED
          : DispenserStatus.INSTALLED_ON_PLAN,
        totalCost: 1800,
        customerProfileId: cust.id,
        waterLevelPercent: 20 + (i % 80),
        batteryPercent: 65 + (i % 35),
        tamperAlert: i % 25 === 0,
        isOnline: i % 12 !== 0,
      },
    });

    const plan = await prisma.dispenserPlan.create({
      data: {
        dispenserId: dispenser.id,
        customerProfileId: cust.id,
        totalCost: 1800,
        initialDeposit: 300,
        amountPaid: isFullyPaid ? 1800 : 300 + (i % 8) * 150,
        outstandingBalance: isFullyPaid ? 0 : Math.max(0, 1500 - (i % 8) * 150),
        monthlyDue: 150,
        nextPaymentDate: new Date(now + 15 * 86400000),
        isFullyPaid,
      },
    });

    await prisma.dispenserPayment.create({
      data: {
        planId: plan.id,
        amount: 150,
        paymentMethod: PaymentMethod.PAYSTACK_MOMO,
        referenceCode: `DSP-PAY-${10001 + i}`,
        paidAt: new Date(now - i * 3600 * 1000),
      },
    });
  }

  await prisma.referral.createMany({
    data: Array.from({ length: COUNT }, (_, i) => ({
      referrerId: agents[i % agents.length].id,
      refereeId: customerProfiles[i].userId,
      referralCode: `FNW-AG-${100 + (i % agents.length)}`,
      commissionEarned: 5,
      isRewarded: i % 2 === 0,
      createdAt: new Date(now - i * 3600 * 1000),
    })),
  });

  await prisma.notification.createMany({
    data: Array.from({ length: COUNT }, (_, i) => ({
      userId: customerProfiles[i].userId,
      role: UserRole.CUSTOMER,
      title: `Order #FN-${10001 + i} Update`,
      message: `Water delivery update #${i + 1} for ${customerProfiles[i].name}.`,
      type: NotificationType.INFO,
      isRead: i % 3 === 0,
      createdAt: new Date(now - i * 1800 * 1000),
    })),
  });

  await prisma.auditLog.createMany({
    data: Array.from({ length: COUNT }, (_, i) => ({
      actorId: admin.id,
      action: i % 2 === 0 ? "ORDER_CONFIRMED" : "STOCK_ADJUSTMENT",
      entityType: i % 2 === 0 ? "Order" : "BottleInventory",
      entityId: `ent_${1000 + i}`,
      createdAt: new Date(now - i * 1800 * 1000),
    })),
  });

  await prisma.otpVerification.createMany({
    data: Array.from({ length: COUNT }, (_, i) => ({
      phone: customerProfiles[i].phone,
      otpCode: String(10000 + ((i * 37) % 89999)),
      expiresAt: new Date(now + (i % 3 === 0 ? -600000 : 600000)),
      verified: i % 2 === 0,
      createdAt: new Date(now - i * 1200 * 1000),
    })),
  });

  console.log(`Stress seed complete: ${COUNT} records created across every section!`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
