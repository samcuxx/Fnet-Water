import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getAdminOtpRecords } from "@/lib/auth-store";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getServerSession(authOptions);
  const role = session?.user?.role;

  if (!session || !session.user) {
    return NextResponse.json(
      { success: false, message: "Unauthorized." },
      { status: 401 }
    );
  }

  if (role !== "ADMIN") {
    return NextResponse.json(
      { success: false, message: "Forbidden. Admin access required." },
      { status: 403 }
    );
  }

  try {
    const codes = await getAdminOtpRecords(100);
    const pending = codes.filter((c) => c.status === "PENDING").length;
    const verified = codes.filter((c) => c.status === "VERIFIED").length;
    const expired = codes.filter((c) => c.status === "EXPIRED").length;

    return NextResponse.json(
      {
        success: true,
        codes,
        summary: {
          total: codes.length,
          pending,
          verified,
          expired,
        },
      },
      {
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate",
        },
      }
    );
  } catch (error) {
    console.error("[Admin OTP Codes Error]:", error);
    return NextResponse.json(
      { success: false, message: "Failed to load OTP codes." },
      { status: 500 }
    );
  }
}
