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
import FileUploadField from "../reusable/FileUploadField";
import { getProjectById } from "@/app/fetch/get/fetch";
import { uploadProjectDesign } from "@/app/fetch/add/fetch";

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
  const normalized = (statusName ?? "").trim().toLowerCase().replace(/\s+/g, "_");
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
  const [designFiles, setDesignFiles] = useState<File[]>([]);
  const [revisionNotes, setRevisionNotes] = useState("");
  const [uploadingDesign, setUploadingDesign] = useState(false);

  useEffect(() => {
    if (!id) {
      setLoading(false);
      return;
    }

    let active = true;

    const loadDetail = async () => {
      setLoading(true);
      const data = await getProjectById(id);
      if (!active) return;

      if (data?.project) {
        const p = data.project;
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

        const mappedDesigns: ProjectDesign[] = (
          Array.isArray(data.designs) ? data.designs : []
        ).map((d: any) => ({
          id: d.id,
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
      }

      setLoading(false);
    };

    loadDetail();

    return () => {
      active = false;
    };
  }, [id]);

  return (
    <main className="min-h-screen bg-[#f6f8fc] p-4 md:p-6">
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
        <ProjectOverview customer={customer} />

        {/* Foto survei ruangan dan dinding */}
        <ProjectRoomGallery rooms={rooms} />

        {/* Referensi dari pelanggan */}
        <ProjectReferenceGallery references={references} />

        {/* Desain yang dibuat oleh desainer */}
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="space-y-3">
            <FileUploadField
              files={designFiles}
              onChange={setDesignFiles}
              accept="image/*"
              multiple
              title="Upload Desain Baru"
              description="Gambar akan otomatis dikonversi ke WebP dan disimpan ke Cloudinary."
            />
            <div className="flex flex-col gap-3 sm:flex-row">
              <input
                type="text"
                value={revisionNotes}
                onChange={(e) => setRevisionNotes(e.target.value)}
                placeholder="Catatan revisi / versi desain (opsional)"
                className="flex-1 rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-violet-500"
              />
              <button
                type="button"
                disabled={uploadingDesign || designFiles.length === 0}
                onClick={async () => {
                  if (!id || designFiles.length === 0) return;
                  setUploadingDesign(true);
                  try {
                    const formData = new FormData();
                    formData.append("projectId", id);
                    formData.append("revisionNotes", revisionNotes);
                    for (const file of designFiles) {
                      formData.append("files", file);
                    }
                    await uploadProjectDesign(formData);
                    setDesignFiles([]);
                    setRevisionNotes("");
                    const refreshed = await getProjectById(id);
                    if (refreshed?.designs) {
                      setDesigns(
                        refreshed.designs.map((d: any) => ({
                          id: d.id,
                          version: `V${d.version_number ?? 1}`,
                          title: `Desain Versi ${d.version_number ?? 1}`,
                          image: d.file_url ?? "",
                          notes: d.revision_notes ?? "",
                          createdAt: d.created_at
                            ? new Date(d.created_at).toLocaleDateString("id-ID")
                            : "",
                        }))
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
                        })
                      );
                    }
                  } catch (err: any) {
                    alert(
                      err?.response?.data?.error || "Gagal mengunggah desain."
                    );
                  } finally {
                    setUploadingDesign(false);
                  }
                }}
                className="inline-flex items-center justify-center rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {uploadingDesign ? "Mengunggah..." : "Upload Desain"}
              </button>
            </div>
          </div>
        </div>

        <ProjectDesignGallery designs={designs} />

        {/* Riwayat aktivitas proyek */}
        <ProjectHistoryTimeline history={history} />
      </div>
    </main>
  );
}
