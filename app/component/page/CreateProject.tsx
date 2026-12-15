"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  getBranch,
  getLeads,
  getMaterials,
  getProfiles,
  getProjectById,
} from "@/app/fetch/get/fetch";
import { createProject } from "@/app/fetch/add/fetch";
import { updateProject } from "@/app/fetch/update/fetch";
import {
  ArrowLeft,
  ClipboardList,
  Users,
  Layers3,
  Camera,
  ImageIcon,
  FileText,
  CheckCircle2,
  FolderPlus,
  MapPin,
  Package,
  PencilRuler,
  Save,
  Building2,
} from "lucide-react";

import ProjectFormSection from "../reusable/ProjectFormSection";
import LeadSelector, {
  type LeadOption,
  type NewCustomerInput,
} from "../reusable/LeadSelector";
import ProjectAssignments, {
  type TeamMember,
} from "../reusable/ProjectAssignments";
import BranchSelector, { type BranchOption } from "../reusable/BranchSelector";
import RoomSurveySection, {
  type RoomDraft,
} from "../reusable/RoomSurveySection";
import MaterialSelector, {
  type MaterialOption,
  type SelectedMaterial,
} from "../reusable/MaterialSelector";
import FileUploadField from "../reusable/FileUploadField";
import ProjectBrief from "../reusable/ProjectBrief";

const createInitialRoom = (): RoomDraft => ({
  id: "initial-room",
  name: "",
  notes: "",
  walls: [
    { id: "initial-wall-front", name: "Dinding depan", files: [] },
    { id: "initial-wall-left", name: "Dinding kiri", files: [] },
    { id: "initial-wall-right", name: "Dinding kanan", files: [] },
    { id: "initial-wall-back", name: "Dinding belakang", files: [] },
  ],
});

export default function CreateProjectPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl p-6 text-sm text-zinc-500">
          Memuat form project...
        </div>
      }
    >
      <CreateProjectForm />
    </Suspense>
  );
}

function CreateProjectForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const editId = searchParams.get("id");
  const isEditMode = Boolean(editId);

  const [leadId, setLeadId] = useState("");
  const [surveyorId, setSurveyorId] = useState("");
  const [designerId, setDesignerId] = useState("");
  const [brief, setBrief] = useState("");
  const [rooms, setRooms] = useState<RoomDraft[]>([createInitialRoom()]);
  const [materials, setMaterials] = useState<SelectedMaterial[]>([]);
  const [references, setReferences] = useState<File[]>([]);
  const [saving, setSaving] = useState(false);
  const [newCustomer, setNewCustomer] = useState<NewCustomerInput | null>(null);
  const [branchId, setBranchId] = useState("");

  const [branches, setBranches] = useState<BranchOption[]>([]);
  const [leads, setLeads] = useState<LeadOption[]>([]);
  const [surveyors, setSurveyors] = useState<TeamMember[]>([]);
  const [designers, setDesigners] = useState<TeamMember[]>([]);
  const [materialOptions, setMaterialOptions] = useState<MaterialOption[]>([]);

  useEffect(() => {
    let active = true;

    const loadFormData = async () => {
      try {
        const [branchRes, leadsRes, profilesRes, materialsRes] =
          await Promise.all([
            getBranch(),
            getLeads(),
            getProfiles(),
            getMaterials(),
          ]);

        if (!active) return;

        setBranches(Array.isArray(branchRes?.data) ? branchRes.data : []);

        const mappedLeads: LeadOption[] = (
          Array.isArray(leadsRes) ? leadsRes : []
        ).map((l: any) => ({
          id: l.id,
          name: l.name ?? "",
          phone: l.phone_number ?? "",
          address: l.address ?? "",
          nominal: Number(l.nominal ?? 0),
          branch: l.branches?.name ?? "",
        }));
        setLeads(mappedLeads);

        const profilesList: TeamMember[] = (
          Array.isArray(profilesRes) ? profilesRes : []
        ).map((p: any) => ({
          id: p.id,
          name: p.full_name ?? p.email ?? "User",
          role: (p.roles?.name ?? "").toLowerCase(),
        }));

        const surveyorList = profilesList.filter((p) =>
          p.role.includes("surveyor"),
        );
        const designerList = profilesList.filter((p) =>
          p.role.includes("designer"),
        );
        setSurveyors(surveyorList.length > 0 ? surveyorList : profilesList);
        setDesigners(designerList.length > 0 ? designerList : profilesList);

        const mappedMaterials: MaterialOption[] = (
          Array.isArray(materialsRes) ? materialsRes : []
        ).map((m: any) => ({
          id: m.id,
          name: m.material_code ?? "",
          category: m.materials_categories?.name ?? "Material",
        }));
        setMaterialOptions(mappedMaterials);

        if (editId) {
          const detail = await getProjectById(editId);
          if (!active) return;

          if (detail?.project) {
            const p = detail.project;
            setLeadId(p.lead_id ?? "");
            setBranchId(p.leads?.branch_id ?? "");
            setSurveyorId(p.surveyor_id ?? "");
            setDesignerId(p.designer_id ?? "");
            setBrief(p.brief ?? "");
          }

          if (Array.isArray(detail?.rooms) && detail.rooms.length > 0) {
            setRooms(
              detail.rooms.map((r: any) => ({
                id: r.id,
                name: r.room_name ?? "",
                notes: r.notes ?? "",
                walls: [
                  { id: crypto.randomUUID(), name: "Dinding depan", files: [] },
                  { id: crypto.randomUUID(), name: "Dinding kiri", files: [] },
                  { id: crypto.randomUUID(), name: "Dinding kanan", files: [] },
                  {
                    id: crypto.randomUUID(),
                    name: "Dinding belakang",
                    files: [],
                  },
                ],
              })),
            );
          }

          if (Array.isArray(detail?.materials)) {
            setMaterials(
              detail.materials.map((m: any) => ({
                materialId: m.material_id,
                quantity: Number(m.quantity ?? 1),
                notes: "",
              })),
            );
          }
        }
      } catch (err) {
        console.error("Failed to load project form data:", err);
      }
    };

    loadFormData();

    return () => {
      active = false;
    };
  }, []);

  const selectedLead = leads.find((lead) => lead.id === leadId);

  const selectedMaterials = useMemo(
    () =>
      materials
        .map((item) => ({
          ...item,
          material: materialOptions.find(
            (material) => material.id === item.materialId,
          ),
        }))
        .filter((item) => item.material),
    [materials, materialOptions],
  );

  const totalPhotos = rooms.reduce(
    (total, room) =>
      total + room.walls.reduce((count, wall) => count + wall.files.length, 0),
    0,
  );

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if ((!leadId && !newCustomer) || !branchId || !brief.trim()) {
      alert("Lengkapi customer, cabang project, dan project brief.");
      return;
    }

    setSaving(true);
    try {
      const formData = new FormData();
      formData.append("leadId", leadId);
      formData.append("branchId", branchId);
      if (surveyorId) formData.append("surveyorId", surveyorId);
      if (designerId) formData.append("designerId", designerId);
      formData.append("brief", brief);
      if (newCustomer) {
        formData.append("newCustomer", JSON.stringify(newCustomer));
      }

      formData.append(
        "rooms",
        JSON.stringify(
          rooms.map((room) => ({
            id: room.id,
            name: room.name,
            notes: room.notes,
            walls: room.walls.map((wall) => ({ id: wall.id, name: wall.name })),
          })),
        ),
      );

      for (const room of rooms) {
        for (const wall of room.walls) {
          for (const file of wall.files) {
            formData.append(`wall_file_${room.id}_${wall.id}`, file);
          }
        }
      }

      formData.append("materials", JSON.stringify(materials));

      for (const file of references) {
        formData.append("reference_files", file);
      }

      if (isEditMode && editId) {
        await updateProject(editId, formData);
        alert("Project berhasil diperbarui!");
      } else {
        await createProject(formData);
        alert("Project berhasil dibuat!");
      }
      router.back();
    } catch (error: any) {
      console.error("Failed to create project:", error);
      alert(
        error?.response?.data?.error ||
          "Gagal membuat project. Silakan coba lagi.",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="mx-auto max-w-7xl space-y-6 pb-12">
      {/* Page header */}
      <div className="flex flex-col gap-4 border-b border-zinc-200 pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <button
            type="button"
            onClick={() => router.back()}
            className="mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-zinc-200 bg-white text-zinc-600 transition hover:bg-zinc-50"
            aria-label="Kembali"
          >
            <ArrowLeft size={18} />
          </button>

          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-extrabold tracking-tight text-zinc-950 sm:text-3xl">
                Create Project
              </h1>
            </div>

            <p className="mt-1 max-w-2xl text-sm leading-5 text-zinc-500">
              Buat project baru, tentukan tim, dan siapkan kebutuhan survey
              sebelum proses desain dimulai.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs font-medium text-zinc-500 sm:self-center">
          <ClipboardList size={16} />
          Status awal: Menunggu Survey
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
          {/* Main form */}
          <div className="min-w-0 space-y-5">
            <ProjectFormSection
              step={1}
              title="Informasi Customer"
              description="Pilih lead yang sudah ada untuk menghubungkan project dengan data customer."
              icon={<Users size={20} />}
            >
              <LeadSelector
                leads={leads}
                value={leadId}
                onChange={setLeadId}
                onCreateCustomer={setNewCustomer}
              />
            </ProjectFormSection>

            <ProjectFormSection
              step={2}
              title="Cabang Project"
              description="Tentukan cabang yang bertanggung jawab atas project."
              icon={<Building2 size={20} />}
            >
              <BranchSelector
                branches={branches}
                value={branchId}
                onChange={setBranchId}
              />
            </ProjectFormSection>

            {/* <ProjectFormSection
              step={2}
              title="Tim Project"
              description="Tentukan personel yang bertanggung jawab atas survey dan desain."
              icon={<PencilRuler size={20} />}
            >
              <ProjectAssignments
                surveyors={surveyors}
                designers={designers}
                surveyorId={surveyorId}
                designerId={designerId}
                onSurveyorChange={setSurveyorId}
                onDesignerChange={setDesignerId}
              />
            </ProjectFormSection> */}

            <ProjectFormSection
              step={3}
              title="Project Brief"
              description="Catat kebutuhan customer, konsep desain, preferensi warna, dan arahan khusus."
              icon={<FileText size={20} />}
            >
              <ProjectBrief value={brief} onChange={setBrief} />
            </ProjectFormSection>

            {/* Form actions */}
            <div className="flex flex-col-reverse gap-3 border-t border-zinc-200 pt-5 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => router.back()}
                className="h-11 rounded-xl border border-zinc-200 bg-white px-5 text-sm font-semibold text-zinc-700 hover:bg-zinc-50"
              >
                Batal
              </button>

              <button
                type="submit"
                disabled={saving}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-zinc-950 px-6 text-sm font-semibold text-white transition hover:bg-zinc-800 disabled:opacity-60"
              >
                <Save size={16} />
                {saving ? "Memvalidasi..." : "Buat Project"}
              </button>
            </div>
          </div>

          {/* Live summary sidebar */}
          <aside className="space-y-4 lg:sticky lg:top-6">
            <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm">
              <div className="border-b border-zinc-100 p-5">
                <div className="flex items-center gap-2">
                  <FolderPlus size={18} className="text-violet-600" />
                  <h2 className="text-sm font-bold text-zinc-900">
                    Ringkasan Project
                  </h2>
                </div>
                <p className="mt-1 text-xs text-zinc-500">
                  Informasi akan diperbarui mengikuti input form.
                </p>
              </div>

              <div className="space-y-4 p-5">
                <SummaryItem
                  label="Customer"
                  value={selectedLead?.name || "Belum dipilih"}
                />

                <SummaryItem
                  label="Alamat"
                  value={selectedLead?.address || "Belum tersedia"}
                  icon={<MapPin size={15} />}
                />

                {/* <SummaryItem
                  label="Surveyor"
                  value={
                    surveyors.find((user) => user.id === surveyorId)
                      ?.name || "Belum ditentukan"
                  }
                />

                <SummaryItem
                  label="Interior Designer"
                  value={
                    designers.find((user) => user.id === designerId)
                      ?.name || "Belum ditentukan"
                  }
                /> */}

                <div className="border-t border-zinc-100 pt-4">
                  <div className="grid grid-cols-2 gap-3">
                    <MiniStat
                      label="Ruangan"
                      value={rooms.length}
                      icon={<Camera size={16} />}
                    />
                    <MiniStat
                      label="Foto Dinding"
                      value={totalPhotos}
                      icon={<ImageIcon size={16} />}
                    />
                    <MiniStat
                      label="Material"
                      value={materials.length}
                      icon={<Package size={16} />}
                    />
                    <MiniStat
                      label="Referensi"
                      value={references.length}
                      icon={<FileText size={16} />}
                    />
                  </div>
                </div>

                {selectedMaterials.length > 0 && (
                  <div className="border-t border-zinc-100 pt-4">
                    <p className="mb-2 text-xs font-semibold text-zinc-500">
                      MATERIAL TERPILIH
                    </p>

                    <div className="flex flex-wrap gap-2">
                      {selectedMaterials.map((item) => (
                        <span
                          key={item.materialId}
                          className="rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 text-xs font-medium text-zinc-700"
                        >
                          {item.material?.name}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <div className="rounded-xl bg-amber-50 p-3">
                  <div className="flex items-start gap-2">
                    <ClipboardList
                      size={16}
                      className="mt-0.5 shrink-0 text-amber-700"
                    />
                    <div>
                      <p className="text-xs font-bold text-amber-900">
                        Status awal
                      </p>
                      <p className="mt-1 text-xs leading-5 text-amber-800">
                        Menunggu Survey. Project dapat dilanjutkan oleh surveyor
                        setelah proses pembuatan terintegrasi.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-4">
              <div className="flex items-center gap-2 text-zinc-700">
                <CheckCircle2 size={17} />
                <p className="text-sm font-semibold">
                  Checklist sebelum membuat project
                </p>
              </div>

              <div className="mt-3 space-y-2">
                <ChecklistItem
                  done={Boolean(leadId)}
                  label="Customer dipilih"
                />
                {/* <ChecklistItem
                  done={Boolean(surveyorId && designerId)}
                  label="Tim ditentukan"
                /> */}
                <ChecklistItem
                  done={
                    rooms.length > 0 &&
                    rooms.every(
                      (room) =>
                        room.name.trim() &&
                        room.walls.length > 0 &&
                        room.walls.every(
                          (wall) => wall.name.trim() && wall.files.length > 0,
                        ),
                    )
                  }
                  label="Survey dan foto dinding"
                />
                <ChecklistItem
                  done={materials.length > 0}
                  label="Material dipilih"
                />
                <ChecklistItem
                  done={Boolean(brief.trim())}
                  label="Project brief diisi"
                />
              </div>
            </div>
          </aside>
        </div>
      </form>
    </main>
  );
}

function SummaryItem({
  label,
  value,
  icon,
}: {
  label: string;
  value: string;
  icon?: React.ReactNode;
}) {
  return (
    <div className="min-w-0">
      <p className="text-xs text-zinc-500">{label}</p>
      <div className="mt-1 flex items-start gap-1.5">
        {icon && <span className="mt-0.5 shrink-0 text-zinc-400">{icon}</span>}
        <p className="break-words text-sm font-medium leading-5 text-zinc-800">
          {value}
        </p>
      </div>
    </div>
  );
}

function MiniStat({
  label,
  value,
  icon,
}: {
  label: string;
  value: number;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-3">
      <div className="flex items-center gap-1.5 text-zinc-400">
        {icon}
        <span className="text-xs">{label}</span>
      </div>
      <p className="mt-2 text-xl font-extrabold text-zinc-900">{value}</p>
    </div>
  );
}

function ChecklistItem({ done, label }: { done: boolean; label: string }) {
  return (
    <div className="flex items-center gap-2">
      <CheckCircle2
        size={15}
        className={done ? "text-emerald-600" : "text-zinc-300"}
      />
      <span className={`text-xs ${done ? "text-zinc-700" : "text-zinc-400"}`}>
        {label}
      </span>
    </div>
  );
}
