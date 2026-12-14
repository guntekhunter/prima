import { createSupabaseAdmin } from "@/utils/supabase/admin";
import { NextResponse } from "next/server";
import crypto from "crypto";

async function uploadDesignToCloudinary(file: File): Promise<string | null> {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error(
      "Cloudinary environment variables (CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET) are not configured."
    );
  }

  const timestamp = Math.floor(Date.now() / 1000).toString();
  const folder = "prima/design";
  const isImage = file.type.startsWith("image/");

  const paramsToSign: Record<string, string> = {
    folder,
    timestamp,
  };
  if (isImage) {
    paramsToSign.format = "webp";
  }

  const signatureBase =
    Object.keys(paramsToSign)
      .sort()
      .map((key) => `${key}=${paramsToSign[key]}`)
      .join("&") + apiSecret;

  const signature = crypto
    .createHash("sha1")
    .update(signatureBase)
    .digest("hex");

  const uploadForm = new FormData();
  uploadForm.append("file", file);
  uploadForm.append("api_key", apiKey);
  uploadForm.append("timestamp", timestamp);
  uploadForm.append("folder", folder);
  uploadForm.append("signature", signature);
  if (isImage) {
    uploadForm.append("format", "webp");
  }

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${cloudName}/auto/upload`,
    {
      method: "POST",
      body: uploadForm,
    }
  );

  if (!res.ok) {
    const errText = await res.text();
    console.error("Cloudinary upload error:", errText);
    return null;
  }

  const data = await res.json();
  return data.secure_url ?? null;
}

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const projectId = (formData.get("projectId") as string | null) || "";
    const roomId = (formData.get("roomId") as string | null) || "";
    const parentDesignId =
      (formData.get("parentDesignId") as string | null) || "";
    const revisionNotes =
      (formData.get("revisionNotes") as string | null) || "";
    const files = formData.getAll("files") as File[];

    if (!projectId) {
      return NextResponse.json(
        { error: "Project ID wajib diisi." },
        { status: 400 }
      );
    }

    const validFiles = files.filter(
      (f) => f instanceof File && f.size > 0
    );
    if (validFiles.length === 0) {
      return NextResponse.json(
        { error: "Pilih minimal satu file desain." },
        { status: 400 }
      );
    }

    const supabase = createSupabaseAdmin();

    let nextVersion = 1;
    if (parentDesignId) {
      const { data: latestDesign } = await supabase
        .from("project_designs")
        .select("version_number")
        .eq("project_id", projectId)
        .or(`id.eq.${parentDesignId},parent_design_id.eq.${parentDesignId}`)
        .order("version_number", { ascending: false })
        .limit(1)
        .maybeSingle();

      nextVersion = Number(latestDesign?.version_number ?? 0) + 1;
    }

    const inserted: any[] = [];

    for (const file of validFiles) {
      const fileUrl = await uploadDesignToCloudinary(file);
      if (!fileUrl) continue;

      const { data: designRow, error: insertError } = await supabase
        .from("project_designs")
        .insert({
          project_id: projectId,
          room_id: roomId || null,
          parent_design_id: parentDesignId || null,
          version_number: nextVersion,
          file_url: fileUrl,
          revision_notes: revisionNotes.trim() || null,
        })
        .select("*")
        .single();

      if (!insertError && designRow) {
        inserted.push(designRow);
        if (parentDesignId) {
          nextVersion += 1;
        }
      }
    }

    if (inserted.length > 0) {
      await supabase.from("project_history").insert({
        project_id: projectId,
        status: "Desain Diunggah",
        notes:
          revisionNotes.trim() ||
          `${inserted.length} file desain baru diunggah.`,
      });
    }

    return NextResponse.json({ designs: inserted }, { status: 201 });
  } catch (err: any) {
    console.error("Upload design error:", err);
    return NextResponse.json(
      { error: err.message || "Internal server error" },
      { status: 500 }
    );
  }
}
