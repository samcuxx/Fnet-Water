import path from "path";
import { NextResponse } from "next/server";
import { uploadAssetToStorage } from "@/lib/minio";

export async function POST(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const folder = searchParams.get("folder") || "general";
    const contentType = request.headers.get("content-type") || "";

    let filename = "";
    let buffer: Buffer | null = null;
    let mimeType = "image/jpeg";

    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      const file = formData.get("file") as File | null;
      if (!file) {
        return NextResponse.json(
          { success: false, error: "No file provided." },
          { status: 400 }
        );
      }
      const bytes = await file.arrayBuffer();
      buffer = Buffer.from(bytes);
      mimeType = file.type || "image/jpeg";
      const ext = path.extname(file.name) || (mimeType.includes("png") ? ".png" : ".jpg");
      filename = `asset-${Date.now()}-${Math.random().toString(36).slice(2, 6)}${ext}`;
    } else {
      const body = await request.json().catch(() => null);
      if (!body?.base64) {
        return NextResponse.json(
          { success: false, error: "No file or base64 data provided." },
          { status: 400 }
        );
      }
      const raw = body.base64.includes(",")
        ? body.base64.split(",")[1]
        : body.base64;
      buffer = Buffer.from(raw, "base64");
      mimeType = body.mimeType || "image/jpeg";
      const ext = mimeType.includes("png") ? ".png" : ".jpg";
      filename = `asset-${Date.now()}-${Math.random().toString(36).slice(2, 6)}${ext}`;
    }

    const uploaded = await uploadAssetToStorage({
      buffer,
      folder,
      filename,
      mimeType,
    });

    const host =
      request.headers.get("x-forwarded-host") ||
      request.headers.get("host") ||
      "localhost:3000";
    const proto = request.headers.get("x-forwarded-proto") || "http";
    const fullUrl = uploaded.url.startsWith("http")
      ? uploaded.url
      : `${proto}://${host}${uploaded.url}`;

    return NextResponse.json({
      success: true,
      url: uploaded.url,
      fullUrl,
      provider: uploaded.provider,
      filename,
    });
  } catch (error) {
    console.error("[Upload Error]:", error);
    return NextResponse.json(
      { success: false, error: "Failed to upload file." },
      { status: 500 }
    );
  }
}
