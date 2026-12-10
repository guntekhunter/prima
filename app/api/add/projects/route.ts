import { createSupabaseAdmin } from "@/utils/supabase/admin";
import { NextResponse } from "next/server";
import crypto from "crypto";

async function uploadFileToCloudinary(
  file: File,
  folderPath: string
): Promise<string | null> {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error(
      "Cloudinary environment variables (CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET) are not configured."
    );
  }

  const timestamp = Math.floor(Date.now() / 1000).toString();
  const folder = folderPath;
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

    const leadIdRaw = (formData.get("leadId") as string | null) || "";
    const branchId = (formData.get("branchId") as string | null) || "";
    const surveyorId = (formData.get("surveyorId") as string | null) || null;
    const designerId = (formData.get("designerId") as string | null) || null;
    const brief = (formData.get("brief") as string | null) || "";
    const createdBy = (formData.get("createdBy") as string | null) || null;
    let projectStatusId =
      (formData.get("projectStatusId") as string | null) || null;

    const newCustomerRaw = formData.get("newCustomer") as string | null;
    const roomsRaw = formData.get("rooms") as string | null;
    const materialsRaw = formData.get("materials") as string | null;

    const newCustomer = newCustomerRaw ? JSON.parse(newCustomerRaw) : null;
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

    if (!brief.trim() || !branchId) {
      return NextResponse.json(
        { error: "Branch dan project brief wajib diisi." },
        { status: 400 }
      );
    }

    const supabase = createSupabaseAdmin();

    // Resolve default project_status_id if not provided
    let statusName = "Survey / Baru";
    if (!projectStatusId) {
      const { data: statuses } = await supabase
        .from("project_status")
        .select("id, name")
        .order("created_at", { ascending: true })
        .limit(1);

      if (statuses && statuses.length > 0) {
        projectStatusId = statuses[0].id;
        statusName = statuses[0].name || statusName;
      }
    }

    // 1. Insert project first (lead_id may be null initially if creating a new lead)
    const initialLeadId =
      leadIdRaw && leadIdRaw !== "new" && !leadIdRaw.startsWith("new-")
        ? leadIdRaw
        : null;

    const { data: project, error: projectError } = await supabase
      .from("projects")
      .insert({
        lead_id: initialLeadId,
        surveyor_id: surveyorId || null,
        designer_id: designerId || null,
        project_status_id: projectStatusId,
        brief: brief.trim(),
        created_by: createdBy || null,
      })
      .select("id")
      .single();

    if (projectError || !project) {
      return NextResponse.json(
        { error: projectError?.message || "Gagal membuat project." },
        { status: 500 }
      );
    }

    const projectId = project.id;

    // 2. If newCustomer is provided, create customer, customers_address, and leads, then link to project
    let finalLeadId = initialLeadId;
    if (newCustomer && !initialLeadId) {
      const { data: customer, error: customerError } = await supabase
        .from("customer")
        .insert({
          name: newCustomer.name || null,
          no_hp: newCustomer.phone || null,
          address: newCustomer.address || null,
        })
        .select("id")
        .single();

      if (customerError) {
        return NextResponse.json(
          { error: `Gagal membuat customer: ${customerError.message}` },
          { status: 500 }
        );
      }

      if (newCustomer.address || newCustomer.maps) {
        const { data: addr } = await supabase
          .from("customers_address")
          .insert({
            customer_id: customer.id,
            address: newCustomer.address || null,
            maps: newCustomer.maps || null,
          })
          .select("id")
          .single();

        if (addr?.id) {
          await supabase
            .from("customer")
            .update({ address_id: addr.id })
            .eq("id", customer.id);
        }
      }

      const { data: newLead, error: leadError } = await supabase
        .from("leads")
        .insert({
          name: newCustomer.name || null,
          phone_number: newCustomer.phone || null,
          address: newCustomer.address || null,
          nominal: newCustomer.nominal ? Number(newCustomer.nominal) : null,
          branch_id: branchId,
          customer_id: customer.id,
          platform_id: null,
        })
        .select("id")
        .single();

      if (leadError || !newLead) {
        return NextResponse.json(
          { error: `Gagal membuat lead: ${leadError?.message}` },
          { status: 500 }
        );
      }

      finalLeadId = newLead.id;

      await supabase
        .from("projects")
        .update({ lead_id: finalLeadId })
        .eq("id", projectId);
    } else if (initialLeadId) {
      // Existing lead/customer selected: create a new lead row for this project
      const { data: sourceLead } = await supabase
        .from("leads")
        .select("name, phone_number, address, nominal, branch_id, customer_id, user_id, status_id")
        .eq("id", initialLeadId)
        .maybeSingle();

      if (sourceLead) {
        const { data: clonedLead, error: clonedLeadError } = await supabase
          .from("leads")
          .insert({
            name: sourceLead.name,
            phone_number: sourceLead.phone_number,
            address: sourceLead.address,
            nominal: sourceLead.nominal,
            branch_id: branchId || sourceLead.branch_id,
            customer_id: sourceLead.customer_id,
            user_id: sourceLead.user_id,
            status_id: sourceLead.status_id,
            platform_id: null,
          })
          .select("id")
          .single();

        if (clonedLeadError || !clonedLead) {
          return NextResponse.json(
            { error: `Gagal membuat lead baru: ${clonedLeadError?.message}` },
            { status: 500 }
          );
        }

        finalLeadId = clonedLead.id;

        await supabase
          .from("projects")
          .update({ lead_id: finalLeadId })
          .eq("id", projectId);
      }
    }

    // 2b. Always create a new invoice for the project's lead
    if (finalLeadId) {
      const { data: leadRow } = await supabase
        .from("leads")
        .select("customer_id, nominal")
        .eq("id", finalLeadId)
        .maybeSingle();

      const { count } = await supabase
        .from("leads")
        .select("*", { count: "exact", head: true });

      const invoiceNumber = `INV-${String(count ?? 0).padStart(6, "0")}`;

      const { error: invoiceInsertError } = await supabase
        .from("invoices")
        .insert({
          lead_id: finalLeadId,
          costumer_id: leadRow?.customer_id ?? null,
          invoice_number: invoiceNumber,
          total_prize: leadRow?.nominal ?? 0,
        });

      if (invoiceInsertError) {
        console.error("Error inserting invoice:", invoiceInsertError);
      }
    }

    // Resolve file_types for tagging uploads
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

    // 3. Insert project_rooms & upload wall photos into project_files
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

      if (roomError || !insertedRoom) {
        console.error("Error inserting room:", roomError?.message);
        continue;
      }

      for (const wall of room.walls || []) {
        const wallFiles = formData.getAll(
          `wall_file_${room.id}_${wall.id}`
        ) as File[];

        for (const file of wallFiles) {
          if (!(file instanceof File) || file.size === 0) continue;

          const fileUrl = await uploadFileToCloudinary(
            file,
            "prima/foto-dinding"
          );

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

    // 4. Upload reference files into project_files
    const referenceFiles = formData.getAll("reference_files") as File[];
    for (const file of referenceFiles) {
      if (!(file instanceof File) || file.size === 0) continue;

      const fileUrl = await uploadFileToCloudinary(
        file,
        "prima/reverensi"
      );

      if (fileUrl) {
        await supabase.from("project_files").insert({
          project_id: projectId,
          file_type_id: referenceFileTypeId,
          file_url: fileUrl,
          notes: "Reference file",
        });
      }
    }

    // 5. Insert project_materials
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

    // 6. Insert project_history
    await supabase.from("project_history").insert({
      project_id: projectId,
      status: statusName,
      notes: "Project dibuat",
    });

    return NextResponse.json(
      { id: projectId, lead_id: finalLeadId, message: "Project berhasil dibuat." },
      { status: 201 }
    );
  } catch (err: any) {
    console.error("Create project error:", err);
    return NextResponse.json(
      { error: err.message || "Internal server error" },
      { status: 500 }
    );
  }
}
