import { createSupabaseAdmin } from "@/utils/supabase/admin";
import { NextResponse } from "next/server";
import crypto from "crypto";

async function uploadToCloudinary(
  file: File,
  folder: string
): Promise<string | null> {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error("Cloudinary environment variables are not configured.");
  }

  const timestamp = Math.floor(Date.now() / 1000).toString();
  const isImage = file.type.startsWith("image/");

  const paramsToSign: Record<string, string> = { folder, timestamp };
  if (isImage) paramsToSign.format = "webp";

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
  if (isImage) uploadForm.append("format", "webp");

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${cloudName}/auto/upload`,
    { method: "POST", body: uploadForm }
  );

  if (!res.ok) {
    console.error("Cloudinary upload error:", await res.text());
    return null;
  }

  const data = await res.json();
  return data.secure_url ?? null;
}

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const projectId = (formData.get("projectId") as string | null) || "";
    const roomsRaw = formData.get("rooms") as string | null;
    const materialsRaw = formData.get("materials") as string | null;

    if (!projectId) {
      return NextResponse.json(
        { error: "Project ID is required." },
        { status: 400 }
      );
    }

    const rooms: Array<{
      id: string;
      name: string;
      notes?: string;
      walls: Array<{ id: string; name: string }>;
    }> = roomsRaw ? JSON.parse(roomsRaw) : [];

    const materials: Array<{
      materialId: string;
      quantity?: number;
      unit?: number;
    }> = materialsRaw ? JSON.parse(materialsRaw) : [];

    const supabase = createSupabaseAdmin();

    const { data: fileTypes } = await supabase
      .from("file_types")
      .select("id, name");

    const surveyFileTypeId =
      fileTypes?.find((ft) => ft.name?.toLowerCase().includes("survey"))?.id ??
      fileTypes?.[0]?.id ??
      null;
    const referenceFileTypeId =
      fileTypes?.find((ft) => ft.name?.toLowerCase().includes("refer"))?.id ??
      fileTypes?.[0]?.id ??
      null;

    // 1. Insert rooms & wall photos
    for (const room of rooms) {
      if (!room.name?.trim()) continue;

      const { data: insertedRoom, error: roomError } = await supabase
        .from("project_rooms")
        .insert({
          project_id: projectId,
          room_name: room.name.trim(),
          notes: room.notes?.trim() || null,
        })
        .select("id")
        .single();

      if (roomError || !insertedRoom) continue;

      for (const wall of room.walls || []) {
        const wallFiles = formData.getAll(
          `wall_file_${room.id}_${wall.id}`
        ) as File[];

        for (const file of wallFiles) {
          if (!(file instanceof File) || file.size === 0) continue;
          const fileUrl = await uploadToCloudinary(file, "prima/foto-dinding");
          if (fileUrl) {
            await supabase.from("project_files").insert({
              project_id: projectId,
              room_id: insertedRoom.id,
              file_type_id: surveyFileTypeId,
              wall_name: wall.name,
              file_url: fileUrl,
            });
          }
        }
      }
    }

    // 2. Sync materials if provided
    if (materialsRaw !== null) {
      await supabase.from("project_materials").delete().eq("project_id", projectId);
      const validMaterials = materials.filter((m) => m.materialId);
      if (validMaterials.length > 0) {
        await supabase.from("project_materials").insert(
          validMaterials.map((m) => ({
            project_id: projectId,
            material_id: m.materialId,
            quantity: m.quantity ?? 1,
            unit: m.unit ?? null,
          }))
        );
      }
    }

    // 3. Upload reference files
    const referenceFiles = formData.getAll("reference_files") as File[];
    for (const file of referenceFiles) {
      if (!(file instanceof File) || file.size === 0) continue;
      const fileUrl = await uploadToCloudinary(file, "prima/reverensi");
      if (fileUrl) {
        await supabase.from("project_files").insert({
          project_id: projectId,
          file_type_id: referenceFileTypeId,
          file_url: fileUrl,
          notes: "Reference file",
        });
      }
    }

    // 4. Update project_status_id to design_in_progress
    const { data: designStatus } = await supabase
      .from("project_status")
      .select("id, name")
      .ilike("name", "design_in_progress")
      .limit(1)
      .maybeSingle();

    if (designStatus?.id) {
      await supabase
        .from("projects")
        .update({
          project_status_id: designStatus.id,
          updated_at: new Date().toISOString(),
        })
        .eq("id", projectId);
    }

    await supabase.from("project_history").insert({
      project_id: projectId,
      status: designStatus?.name || "design_in_progress",
      notes: "Data survey ruangan, material, atau referensi diperbarui.",
    });

    return NextResponse.json(
      {
        message: "Survey berhasil disimpan.",
        project_status_id: designStatus?.id ?? null,
      },
      { status: 201 }
    );
  } catch (err: any) {
    console.error("Project survey upload error:", err);
    return NextResponse.json(
      { error: err.message || "Internal server error" },
      { status: 500 }
    );
  }
}
