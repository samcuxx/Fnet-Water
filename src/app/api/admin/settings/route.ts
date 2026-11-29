import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { getSystemSettings, updateSystemSettings } from "@/lib/settings-store";

export const dynamic = "force-dynamic";

export async function GET() {
  const settings = getSystemSettings();
  return NextResponse.json({
    success: true,
    settings,
  });
}

export async function PATCH(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    const role = (session?.user as { role?: string } | undefined)?.role;

    if (!session?.user || (role !== "ADMIN" && role !== "MANAGER")) {
      return NextResponse.json(
        { success: false, message: "Unauthorized." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const settings = updateSystemSettings(body);

    return NextResponse.json({
      success: true,
      message: "System rules & settings updated.",
      settings,
    });
  } catch (error) {
    console.error("[Admin Settings PATCH Error]:", error);
    return NextResponse.json(
      { success: false, message: "Failed to update settings." },
      { status: 500 }
    );
  }
}
