import { createSupabaseAdmin } from "@/utils/supabase/admin";
import { NextResponse } from "next/server";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    if (!id) {
      return NextResponse.json(
        { error: "Project ID is required" },
        { status: 400 }
      );
    }

    const formData = await req.formData();
    const leadId = (formData.get("leadId") as string | null) || null;
    const branchId = (formData.get("branchId") as string | null) || "";
    const surveyorId = (formData.get("surveyorId") as string | null) || null;
    const designerId = (formData.get("designerId") as string | null) || null;
    const brief = (formData.get("brief") as string | null) || "";
    const materialsRaw = formData.get("materials") as string | null;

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

    const { error: updateError } = await supabase
      .from("projects")
      .update({
        ...(leadId && !leadId.startsWith("new-") ? { lead_id: leadId } : {}),
        surveyor_id: surveyorId || null,
        designer_id: designerId || null,
        brief: brief.trim(),
        updated_at: new Date().toISOString(),
      })
      .eq("id", id);

    if (updateError) {
      return NextResponse.json(
        { error: updateError.message },
        { status: 500 }
      );
    }

    if (leadId && !leadId.startsWith("new-") && branchId) {
      await supabase
        .from("leads")
        .update({ branch_id: branchId })
        .eq("id", leadId);
    }

    // Sync project_materials
    await supabase.from("project_materials").delete().eq("project_id", id);
    const validMaterials = materials.filter((m) => m.materialId);
    if (validMaterials.length > 0) {
      await supabase.from("project_materials").insert(
        validMaterials.map((m) => ({
          project_id: id,
          material_id: m.materialId,
          quantity: m.quantity ?? 1,
          unit: m.unit ?? null,
        }))
      );
    }

    await supabase.from("project_history").insert({
      project_id: id,
      status: "Project Diperbarui",
      notes: "Data project diperbarui.",
    });

    return NextResponse.json({ id, message: "Project berhasil diperbarui." });
  } catch (err: any) {
    console.error("Update project error:", err);
    return NextResponse.json(
      { error: err.message || "Internal server error" },
      { status: 500 }
    );
  }
}
