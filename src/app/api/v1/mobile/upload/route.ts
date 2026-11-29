import path from "path";
import {
  getRequestOrigin,
  mobileError,
  mobileSuccess,
  verifyMobileAuth,
} from "@/lib/mobile-auth";
import { uploadAssetToStorage } from "@/lib/minio";

export async function POST(request: Request) {
  try {
    const authResult = await verifyMobileAuth(request);
    if (!authResult.ok) return authResult.response;

    const contentType = request.headers.get("content-type") || "";
    let filename = "";
    let buffer: Buffer | null = null;
    let mimeType = "image/jpeg";

    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      const file = formData.get("file") as File | null;
      if (!file) {
        return mobileError("BAD_REQUEST", "No file provided in form-data.", 400);
      }
      const bytes = await file.arrayBuffer();
      buffer = Buffer.from(bytes);
      mimeType = file.type || "image/jpeg";
      const ext =
        path.extname(file.name) || (mimeType.includes("png") ? ".png" : ".jpg");
      filename = `avatar-${authResult.user.id}-${Date.now()}${ext}`;
    } else {
      const body = await request.json().catch(() => null);
      if (!body?.base64) {
        return mobileError(
          "BAD_REQUEST",
          "Provide a file or base64 data to upload.",
          400
        );
      }
      const raw = body.base64.includes(",")
        ? body.base64.split(",")[1]
        : body.base64;
      buffer = Buffer.from(raw, "base64");
      mimeType = body.mimeType || "image/jpeg";
      const ext = mimeType.includes("png") ? ".png" : ".jpg";
      filename = `avatar-${authResult.user.id}-${Date.now()}${ext}`;
    }

    if (!buffer || buffer.length === 0) {
      return mobileError("BAD_REQUEST", "Uploaded file buffer is empty.", 400);
    }

    const uploaded = await uploadAssetToStorage({
      buffer,
      folder: "avatars",
      filename,
      mimeType,
    });

    const origin = getRequestOrigin(request);
    const fullUrl = uploaded.url.startsWith("http")
      ? uploaded.url
      : `${origin}${uploaded.url}`;

    return mobileSuccess(
      {
        url: uploaded.url,
        fullUrl,
        provider: uploaded.provider,
        filename,
        size: buffer.length,
        mimeType,
      },
      201,
      "Image uploaded successfully."
    );
  } catch (error) {
    console.error("[Mobile Upload Error]:", error);
    return mobileError("SERVER_ERROR", "Failed to upload image.", 500);
  }
}
