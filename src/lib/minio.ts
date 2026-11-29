import crypto from "crypto";
import { mkdir, writeFile } from "fs/promises";
import path from "path";

interface StorageUploadResult {
  url: string;
  key: string;
  provider: "minio" | "local";
}

function hmacSha256(key: Buffer | string, data: string): Buffer {
  return crypto.createHmac("sha256", key).update(data, "utf8").digest();
}

function sha256Hex(data: Buffer | string): string {
  return crypto.createHash("sha256").update(data).digest("hex");
}

function getMinioConfig() {
  const endpoint = (
    process.env.MINIO_ENDPOINT ||
    process.env.S3_ENDPOINT ||
    ""
  ).replace(/\/+$/, "");
  const bucket =
    process.env.MINIO_BUCKET ||
    process.env.S3_BUCKET_NAME ||
    "fnet-water-assets";
  const accessKey =
    process.env.MINIO_ACCESS_KEY ||
    process.env.S3_ACCESS_KEY ||
    process.env.AWS_ACCESS_KEY_ID ||
    "";
  const secretKey =
    process.env.MINIO_SECRET_KEY ||
    process.env.S3_SECRET_KEY ||
    process.env.AWS_SECRET_ACCESS_KEY ||
    "";
  const region = process.env.S3_REGION || "us-east-1";

  return {
    enabled: Boolean(endpoint && accessKey && secretKey),
    endpoint,
    bucket,
    accessKey,
    secretKey,
    region,
  };
}

async function putObjectToMinio(
  key: string,
  body: Buffer,
  contentType: string
): Promise<string> {
  const cfg = getMinioConfig();
  const parsed = new URL(cfg.endpoint);
  const host = parsed.host;
  const now = new Date();
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, "");
  const dateStamp = amzDate.slice(0, 8);
  const payloadHash = sha256Hex(body);
  const canonicalUri = `/${cfg.bucket}/${key}`;

  const canonicalHeaders =
    `content-type:${contentType}\n` +
    `host:${host}\n` +
    `x-amz-content-sha256:${payloadHash}\n` +
    `x-amz-date:${amzDate}\n`;

  const signedHeaders = "content-type;host;x-amz-content-sha256;x-amz-date";
  const canonicalRequest = [
    "PUT",
    canonicalUri,
    "",
    canonicalHeaders,
    signedHeaders,
    payloadHash,
  ].join("\n");

  const credentialScope = `${dateStamp}/${cfg.region}/s3/aws4_request`;
  const stringToSign = [
    "AWS4-HMAC-SHA256",
    amzDate,
    credentialScope,
    sha256Hex(canonicalRequest),
  ].join("\n");

  const kDate = hmacSha256(`AWS4${cfg.secretKey}`, dateStamp);
  const kRegion = hmacSha256(kDate, cfg.region);
  const kService = hmacSha256(kRegion, "s3");
  const kSigning = hmacSha256(kService, "aws4_request");
  const signature = crypto
    .createHmac("sha256", kSigning)
    .update(stringToSign, "utf8")
    .digest("hex");

  const authorization =
    `AWS4-HMAC-SHA256 Credential=${cfg.accessKey}/${credentialScope}, ` +
    `SignedHeaders=${signedHeaders}, Signature=${signature}`;

  const targetUrl = `${cfg.endpoint}${canonicalUri}`;
  const res = await fetch(targetUrl, {
    method: "PUT",
    headers: {
      "Content-Type": contentType,
      "x-amz-content-sha256": payloadHash,
      "x-amz-date": amzDate,
      Authorization: authorization,
    },
    body: new Uint8Array(body),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`MinIO upload failed (${res.status}): ${errText}`);
  }

  return targetUrl;
}

export async function uploadAssetToStorage(options: {
  buffer: Buffer;
  folder: string;
  filename: string;
  mimeType: string;
}): Promise<StorageUploadResult> {
  const safeFolder = options.folder.replace(/[^a-zA-Z0-9_-]/g, "") || "general";
  const key = `${safeFolder}/${options.filename}`;
  const cfg = getMinioConfig();

  if (cfg.enabled) {
    try {
      const url = await putObjectToMinio(key, options.buffer, options.mimeType);
      return { url, key, provider: "minio" };
    } catch (err) {
      console.warn("[MinIO] Falling back to local upload:", err);
    }
  }

  const uploadDir = path.join(process.cwd(), "public", "uploads", safeFolder);
  await mkdir(uploadDir, { recursive: true });
  await writeFile(path.join(uploadDir, options.filename), options.buffer);

  return {
    url: `/uploads/${safeFolder}/${options.filename}`,
    key,
    provider: "local",
  };
}
