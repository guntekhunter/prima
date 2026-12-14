import { createSupabaseAdmin } from "@/utils/supabase/admin";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(
  _req: Request,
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

    const supabase = createSupabaseAdmin();

    const [
      { data: project, error: projectError },
      { data: rooms },
      { data: files },
      { data: designs },
      { data: history },
      { data: materials },
    ] = await Promise.all([
      supabase
        .from("projects")
        .select(`
          id,
          brief,
          created_at,
          lead_id,
          surveyor_id,
          designer_id,
          project_status_id,
          leads(name, phone_number, address, nominal, branch_id, branches(name)),
          project_status(name)
        `)
        .eq("id", id)
        .maybeSingle(),
      supabase
        .from("project_rooms")
        .select("id, room_name, notes")
        .eq("project_id", id)
        .order("created_at", { ascending: true }),
      supabase
        .from("project_files")
        .select("id, room_id, wall_name, file_url, notes, created_at")
        .eq("project_id", id)
        .order("created_at", { ascending: true }),
      supabase
        .from("project_designs")
        .select("id, room_id, parent_design_id, version_number, file_url, revision_notes, created_at")
        .eq("project_id", id)
        .order("version_number", { ascending: false }),
      supabase
        .from("project_history")
        .select("id, status, notes, created_at")
        .eq("project_id", id)
        .order("created_at", { ascending: false }),
      supabase
        .from("project_materials")
        .select("id, material_id, quantity, unit")
        .eq("project_id", id),
    ]);

    if (projectError) {
      return NextResponse.json(
        { error: projectError.message },
        { status: 500 }
      );
    }

    if (!project) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    return NextResponse.json({
      project,
      rooms: rooms ?? [],
      files: files ?? [],
      designs: designs ?? [],
      history: history ?? [],
      materials: materials ?? [],
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Internal server error" },
      { status: 500 }
    );
  }
}
