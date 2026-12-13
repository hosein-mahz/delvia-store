import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { getPublicSiteUrl } from "@/lib/get-brand";

export const runtime = "nodejs";

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const extensions = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
  "image/avif": ".avif",
} as const;

type SupportedImageType = keyof typeof extensions;

function hasImageSignature(type: SupportedImageType, data: Buffer): boolean {
  switch (type) {
    case "image/jpeg":
      return data.length >= 3 && data[0] === 0xff && data[1] === 0xd8 && data[2] === 0xff;
    case "image/png":
      return data.length >= 8 && data.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
    case "image/webp":
      return data.length >= 12 && data.toString("ascii", 0, 4) === "RIFF" && data.toString("ascii", 8, 12) === "WEBP";
    case "image/gif":
      return data.length >= 6 && ["GIF87a", "GIF89a"].includes(data.toString("ascii", 0, 6));
    case "image/avif":
      return data.length >= 12 && data.toString("ascii", 4, 8) === "ftyp" && ["avif", "avis"].includes(data.toString("ascii", 8, 12));
  }
}

export async function POST(request: Request) {
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ error: "Expected multipart/form-data with a file field." }, { status: 400 });
  }

  const file = form.get("file");
  if (!file || typeof file === "string") {
    return NextResponse.json({ error: "A file field is required." }, { status: 400 });
  }
  if (file.size < 1 || file.size > MAX_FILE_SIZE) {
    return NextResponse.json({ error: "Image size must be between 1 byte and 10 MB." }, { status: 413 });
  }

  const contentType = file.type as SupportedImageType;
  if (!Object.prototype.hasOwnProperty.call(extensions, contentType)) {
    return NextResponse.json({ error: "Only JPEG, PNG, WebP, GIF, and AVIF images are accepted." }, { status: 415 });
  }

  try {
    const data = Buffer.from(await file.arrayBuffer());
    if (!hasImageSignature(contentType, data)) {
      return NextResponse.json({ error: "File content does not match its image content type." }, { status: 415 });
    }

    const filename = `${randomUUID()}${extensions[contentType]}`;
    const uploadDirectory = path.join(process.cwd(), "public", "uploads", "products");
    const siteUrl = getPublicSiteUrl();
    await mkdir(uploadDirectory, { recursive: true });
    await writeFile(path.join(uploadDirectory, filename), data, { flag: "wx" });

    return NextResponse.json({
      url: `${siteUrl}/uploads/products/${filename}`,
      filename,
      contentType,
      size: data.byteLength,
    }, { status: 201 });
  } catch (error) {
    console.error("Admin API image upload failed.", error);
    return NextResponse.json({ error: "Unable to save image." }, { status: 500 });
  }
}
