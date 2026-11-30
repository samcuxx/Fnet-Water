import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { executeSystemReset, type SystemResetMode } from "@/lib/system-reset";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  const role = session?.user?.role;

  if (!session || !session.user || role !== "ADMIN") {
    return NextResponse.json(
      { success: false, message: "Forbidden. System Administrator access required." },
      { status: 403 }
    );
  }

  try {
    const body = await req.json().catch(() => ({}));
    const mode = body?.mode as SystemResetMode;
    const confirmationPhrase = String(body?.confirmationPhrase || "").trim();
    const clearCatalog = Boolean(body?.clearCatalog);

    if (mode !== "WIPE_TRANSACTIONS" && mode !== "WIPE_ALL") {
      return NextResponse.json(
        { success: false, message: "Invalid reset mode." },
        { status: 400 }
      );
    }

    const expectedPhrase =
      mode === "WIPE_ALL" ? "RESET SYSTEM" : "WIPE TRANSACTIONS";

    if (confirmationPhrase !== expectedPhrase) {
      return NextResponse.json(
        {
          success: false,
          message: `Please type "${expectedPhrase}" exactly to confirm.`,
        },
        { status: 400 }
      );
    }

    const currentAdminId = (session.user as { id?: string }).id;
    const currentAdminEmail = session.user.email || undefined;

    const result = await executeSystemReset({
      mode,
      currentAdminId,
      currentAdminEmail,
      clearCatalog,
    });

    return NextResponse.json(
      {
        ...result,
        message:
          mode === "WIPE_ALL"
            ? "System wiped cleanly. Only your System Admin account remains."
            : "All transactions, orders, deliveries, and logs have been cleared.",
      },
      {
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate",
        },
      }
    );
  } catch (error) {
    console.error("[Admin System Reset Error]:", error);
    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error ? error.message : "Failed to reset system data.",
      },
      { status: 500 }
    );
  }
}
