"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Pencil, FolderKanban } from "lucide-react";

import type {
  ProjectCustomer,
  ProjectRoom,
  ProjectReference,
  ProjectDesign,
  ProjectHistoryItem,
} from "@/app/types/types";
import ProjectStatusBadge, {
  type ProjectStatus,
} from "../reusable/ProjectStatusBadge";
import ProjectOverview from "../reusable/ProjectOverview";
import ProjectRoomGallery from "../reusable/ProjectRoomGallery";
import ProjectReferenceGallery from "../reusable/ProjectReferenceGallery";
import ProjectDesignGallery from "../reusable/ProjectDesignGallery";
import ProjectHistoryTimeline from "../reusable/ProjectHistoryTimeline";
import RoomSurveySection, {
  type RoomDraft,
} from "../reusable/RoomSurveySection";
import MaterialSelector, {
  type MaterialOption,
  type SelectedMaterial,
} from "../reusable/MaterialSelector";
import FileUploadField from "../reusable/FileUploadField";
import { getMaterials, getProjectById } from "@/app/fetch/get/fetch";
import { updateLead } from "@/app/fetch/update/fetch";
import { uploadProjectSurvey } from "@/app/fetch/add/fetch";

const validStatuses: ProjectStatus[] = [
  "pending_survey",
  "survey_in_progress",
  "pending_design",
  "design_in_progress",
  "revision_requested",
  "design_submitted",
  "approved",
];

function normalizeStatus(statusName?: string | null): ProjectStatus {
  const normalized = (statusName ?? "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "_");
  if (validStatuses.includes(normalized as ProjectStatus)) {
    return normalized as ProjectStatus;
  }
  return "pending_survey";
}

export default function ProjectDetail({ projectId }: { projectId?: string }) {
  const params = useParams();
  const router = useRouter();
  const id = projectId || (typeof params?.id === "string" ? params.id : "");

  const [loading, setLoading] = useState(true);
  const [leadId, setLeadId] = useState<string | null>(null);
  const [status, setStatus] = useState<ProjectStatus>("pending_survey");
  const [customer, setCustomer] = useState<ProjectCustomer>({
    name: "-",
    phone: "-",
    email: "-",
    address: "-",
    branch: "-",
    nominal: 0,
    projectName: "-",
    brief: "-",
  });
  const [rooms, setRooms] = useState<ProjectRoom[]>([]);
  const [references, setReferences] = useState<ProjectReference[]>([]);
  const [designs, setDesigns] = useState<ProjectDesign[]>([]);
  const [history, setHistory] = useState<ProjectHistoryItem[]>([]);
  const [materialOptions, setMaterialOptions] = useState<MaterialOption[]>([]);
  const [selectedMaterials, setSelectedMaterials] = useState<
    SelectedMaterial[]
  >([]);
  const [surveyRooms, setSurveyRooms] = useState<RoomDraft[]>([]);
  const [referenceFiles, setReferenceFiles] = useState<File[]>([]);
  const [savingSurvey, setSavingSurvey] = useState(false);
  const [savingRefs, setSavingRefs] = useState(false);

  useEffect(() => {
    if (!id) {
      setLoading(false);
      return;
    }

    let active = true;

    const loadDetail = async () => {
      setLoading(true);
      const [data, materialsRes] = await Promise.all([
        getProjectById(id),
        getMaterials(),
      ]);
      if (!active) return;

      setMaterialOptions(
        (Array.isArray(materialsRes) ? materialsRes : []).map((m: any) => ({
          id: m.id,
          name: m.material_code ?? "",
          category: m.materials_categories?.name ?? "Material",
        })),
      );

      if (data?.project) {
        const p = data.project;
        setLeadId(p.lead_id ?? null);
        setStatus(normalizeStatus(p.project_status?.name));
        setCustomer({
          name: p.leads?.name ?? "Customer",
          phone: p.leads?.phone_number ?? "-",
          email: "-",
          address: p.leads?.address ?? "-",
          branch: p.leads?.branches?.name ?? "-",
          nominal: Number(p.leads?.nominal ?? 0),
          projectName: p.brief ?? "Project",
          brief: p.brief ?? "-",
        });

        const files: any[] = Array.isArray(data.files) ? data.files : [];

        const mappedRooms: ProjectRoom[] = (
          Array.isArray(data.rooms) ? data.rooms : []
        ).map((r: any) => ({
          id: r.id,
          name: r.room_name ?? "Ruangan",
          dimensions: "-",
          notes: r.notes ?? "",
          walls: files
            .filter((f) => f.room_id === r.id)
            .map((f) => ({
              name: f.wall_name ?? "Dinding",
              dimensions: "-",
              image: f.file_url ?? "",
            })),
        }));
        setRooms(mappedRooms);

        const mappedRefs: ProjectReference[] = files
          .filter((f) => !f.room_id)
          .map((f) => ({
            id: f.id,
            title: f.notes ?? "Referensi",
            image: f.file_url ?? "",
            notes: f.notes ?? "",
          }));
        setReferences(mappedRefs);

        const mappedDesigns = (
          Array.isArray(data.designs) ? data.designs : []
        ).map((d: any) => ({
          id: d.id,
          roomId: d.room_id ?? null,
          parentDesignId: d.parent_design_id ?? null,
          version: `V${d.version_number ?? 1}`,
          title: `Desain Versi ${d.version_number ?? 1}`,
          image: d.file_url ?? "",
          notes: d.revision_notes ?? "",
          createdAt: d.created_at
            ? new Date(d.created_at).toLocaleDateString("id-ID")
            : "",
        }));
        setDesigns(mappedDesigns);

        const mappedHistory: ProjectHistoryItem[] = (
          Array.isArray(data.history) ? data.history : []
        ).map((h: any) => {
          const dt = h.created_at ? new Date(h.created_at) : null;
          return {
            id: String(h.id),
            title: h.status ?? "Update",
            description: h.notes ?? "",
            user: "System",
            date: dt ? dt.toLocaleDateString("id-ID") : "",
            time: dt
              ? dt.toLocaleTimeString("id-ID", {
                  hour: "2-digit",
                  minute: "2-digit",
                })
              : "",
            type: "status",
          };
        });
        setHistory(mappedHistory);

        if (Array.isArray(data.materials)) {
          setSelectedMaterials(
            data.materials.map((m: any) => ({
              materialId: m.material_id,
              quantity: Number(m.quantity ?? 1),
              notes: "",
            })),
          );
        }
      }

      setLoading(false);
    };

    loadDetail();

    return () => {
      active = false;
    };
  }, [id]);

  return (
    <main className="min-h-screen">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <button
              type="button"
              onClick={() => window.history.back()}
              className="rounded-lg border border-slate-200 bg-white p-2 text-slate-600 transition hover:bg-slate-50"
              aria-label="Kembali"
            >
              <ArrowLeft size={20} />
            </button>

            <div>
              <div className="flex items-center gap-2">
                <FolderKanban size={20} className="text-violet-600" />
                <h1 className="text-xl font-bold text-slate-900 md:text-2xl">
                  Detail Proyek
                </h1>
              </div>

              <p className="mt-1 text-sm text-slate-500">
                PRJ-2026-001 · Interior Rumah Andi
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => router.push(`/project-monitoring/create?id=${id}`)}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-violet-700"
          >
            <Pencil size={16} />
            Edit Proyek
          </button>
        </div>

        {/* Status */}
        <div className="flex items-center gap-3">
          <ProjectStatusBadge status={status} />
        </div>

        {/* Informasi pelanggan dan proyek */}
        <ProjectOverview
          customer={customer}
          onUpdateNominal={
            leadId
              ? async (nominal) => {
                  await updateLead(leadId, { nominal });
                  setCustomer((prev) => ({ ...prev, nominal }));
                }
              : undefined
          }
        />

        {/* Foto survei ruangan dan dinding + Upload Survey & Material */}
        <div className="space-y-4">
          <ProjectRoomGallery rooms={rooms} />

          <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div>
              <h3 className="text-base font-semibold text-slate-900">
                Tambah Survey Ruangan & Material
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Surveyor dapat menambahkan ruangan, foto dinding, dan memilih
                material project di sini.
              </p>
            </div>

            <RoomSurveySection rooms={surveyRooms} onChange={setSurveyRooms} />

            <div className="border-t border-slate-100 pt-4">
              <h4 className="mb-3 text-sm font-semibold text-slate-800">
                Material Project
              </h4>
              <MaterialSelector
                materials={materialOptions}
                selected={selectedMaterials}
                onChange={setSelectedMaterials}
              />
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                disabled={savingSurvey}
                onClick={async () => {
                  if (!id) return;
                  setSavingSurvey(true);
                  try {
                    const formData = new FormData();
                    formData.append("projectId", id);
                    formData.append(
                      "rooms",
                      JSON.stringify(
                        surveyRooms.map((r) => ({
                          id: r.id,
                          name: r.name,
                          notes: r.notes,
                          walls: r.walls.map((w) => ({
                            id: w.id,
                            name: w.name,
                          })),
                        })),
                      ),
                    );
                    for (const r of surveyRooms) {
                      for (const w of r.walls) {
                        for (const f of w.files) {
                          formData.append(`wall_file_${r.id}_${w.id}`, f);
                        }
                      }
                    }
                    formData.append(
                      "materials",
                      JSON.stringify(selectedMaterials),
                    );
                    const surveyRes = await uploadProjectSurvey(formData);
                    setSurveyRooms([]);
                    if (surveyRes?.project_status_id) {
                      setStatus("design_in_progress");
                    }
                    const refreshed = await getProjectById(id);
                    if (refreshed?.rooms) {
                      const files: any[] = Array.isArray(refreshed.files)
                        ? refreshed.files
                        : [];
                      setRooms(
                        refreshed.rooms.map((r: any) => ({
                          id: r.id,
                          name: r.room_name ?? "Ruangan",
                          dimensions: "-",
                          notes: r.notes ?? "",
                          walls: files
                            .filter((f) => f.room_id === r.id)
                            .map((f) => ({
                              name: f.wall_name ?? "Dinding",
                              dimensions: "-",
                              image: f.file_url ?? "",
                            })),
                        })),
                      );
                    }
                    alert("Survey & material berhasil disimpan!");
                  } catch (err: any) {
                    alert(
                      err?.response?.data?.error ||
                        "Gagal menyimpan survey & material.",
                    );
                  } finally {
                    setSavingSurvey(false);
                  }
                }}
                className="inline-flex items-center justify-center rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-700 disabled:opacity-50"
              >
                {savingSurvey ? "Menyimpan..." : "Simpan Survey & Material"}
              </button>
            </div>
          </div>
        </div>

        {/* Referensi dari pelanggan + Upload Design References */}
        <div className="space-y-4">
          <ProjectReferenceGallery references={references} />

          <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <FileUploadField
              files={referenceFiles}
              onChange={setReferenceFiles}
              accept="image/*,.pdf"
              multiple
              title="Upload Design References"
              description="Surveyor dapat mengunggah gambar inspirasi atau PDF referensi dari customer."
            />
            <div className="flex justify-end">
              <button
                type="button"
                disabled={savingRefs || referenceFiles.length === 0}
                onClick={async () => {
                  if (!id || referenceFiles.length === 0) return;
                  setSavingRefs(true);
                  try {
                    const formData = new FormData();
                    formData.append("projectId", id);
                    for (const f of referenceFiles) {
                      formData.append("reference_files", f);
                    }
                    await uploadProjectSurvey(formData);
                    setReferenceFiles([]);
                    const refreshed = await getProjectById(id);
                    if (refreshed?.files) {
                      setReferences(
                        refreshed.files
                          .filter((f: any) => !f.room_id)
                          .map((f: any) => ({
                            id: f.id,
                            title: f.notes ?? "Referensi",
                            image: f.file_url ?? "",
                            notes: f.notes ?? "",
                          })),
                      );
                    }
                    alert("Referensi berhasil diunggah!");
                  } catch (err: any) {
                    alert(
                      err?.response?.data?.error ||
                        "Gagal mengunggah referensi.",
                    );
                  } finally {
                    setSavingRefs(false);
                  }
                }}
                className="inline-flex items-center justify-center rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-700 disabled:opacity-50"
              >
                {savingRefs ? "Mengunggah..." : "Upload Referensi"}
              </button>
            </div>
          </div>
        </div>

        {/* Desain yang dibuat oleh desainer */}
        <ProjectDesignGallery
          designs={designs}
          rooms={rooms}
          projectId={id}
          onUploaded={async () => {
            if (!id) return;
            const refreshed = await getProjectById(id);
            if (refreshed?.designs) {
              setDesigns(
                refreshed.designs.map((d: any) => ({
                  id: d.id,
                  roomId: d.room_id ?? null,
                  parentDesignId: d.parent_design_id ?? null,
                  version: `V${d.version_number ?? 1}`,
                  title: `Desain Versi ${d.version_number ?? 1}`,
                  image: d.file_url ?? "",
                  notes: d.revision_notes ?? "",
                  createdAt: d.created_at
                    ? new Date(d.created_at).toLocaleDateString("id-ID")
                    : "",
                })),
              );
            }
            if (refreshed?.history) {
              setHistory(
                refreshed.history.map((h: any) => {
                  const dt = h.created_at ? new Date(h.created_at) : null;
                  return {
                    id: String(h.id),
                    title: h.status ?? "Update",
                    description: h.notes ?? "",
                    user: "System",
                    date: dt ? dt.toLocaleDateString("id-ID") : "",
                    time: dt
                      ? dt.toLocaleTimeString("id-ID", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })
                      : "",
                    type: "status",
                  };
                }),
              );
            }
          }}
        />

        {/* Riwayat aktivitas proyek */}
        <ProjectHistoryTimeline history={history} />
      </div>
    </main>
  );
}
