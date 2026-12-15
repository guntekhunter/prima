"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, SlidersHorizontal, FolderKanban, Plus } from "lucide-react";

import ProjectCard, { Project } from "../reusable/ProjectCard";

import type { ProjectStatus } from "../reusable/ProjectStatusBadge";
import { getProjects } from "@/app/fetch/get/fetch";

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

const statusOptions: { value: ProjectStatus | "all"; label: string }[] = [
  { value: "all", label: "Semua Status" },
  { value: "pending_survey", label: "Menunggu Survey" },
  { value: "survey_in_progress", label: "Survey Berlangsung" },
  { value: "pending_design", label: "Menunggu Desain" },
  { value: "design_in_progress", label: "Desain Dikerjakan" },
  { value: "revision_requested", label: "Perlu Revisi" },
  { value: "design_submitted", label: "Menunggu Persetujuan" },
  { value: "approved", label: "Disetujui" },
];

export default function ProjectMonitoring() {
  const router = useRouter();
  const [projects, setProjects] = useState<Project[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<ProjectStatus | "all">(
    "all",
  );

  useEffect(() => {
    let active = true;

    const loadProjects = async () => {
      const data = await getProjects();
      if (!active) return;

      const mapped: Project[] = (Array.isArray(data) ? data : []).map(
        (item: any) => ({
          id: item.id,
          invoiceNumber: Array.isArray(item.leads?.invoices)
            ? item.leads.invoices[0]?.invoice_number
            : item.leads?.invoices?.invoice_number,
          customerName: item.leads?.name ?? "Customer",
          projectName: item.brief ?? "Project",
          address: item.leads?.address ?? "-",
          nominal: Number(item.leads?.nominal ?? 0),
          status: normalizeStatus(item.project_status?.name),
          createdAt: item.created_at
            ? new Date(item.created_at).toISOString().slice(0, 10)
            : "",
        }),
      );

      setProjects(mapped);
    };

    loadProjects();

    return () => {
      active = false;
    };
  }, []);

  const filteredProjects = useMemo(() => {
    const query = search.trim().toLowerCase();

    return projects.filter((project) => {
      const matchesSearch =
        !query ||
        project.customerName.toLowerCase().includes(query) ||
        project.projectName.toLowerCase().includes(query) ||
        project.address.toLowerCase().includes(query) ||
        project.id.toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === "all" || project.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [projects, search, statusFilter]);

  const summary = useMemo(
    () => ({
      total: projects.length,
      inProgress: projects.filter((project) =>
        [
          "survey_in_progress",
          "pending_design",
          "design_in_progress",
          "design_submitted",
        ].includes(project.status),
      ).length,
      revisions: projects.filter(
        (project) => project.status === "revision_requested",
      ).length,
      approved: projects.filter((project) => project.status === "approved")
        .length,
    }),
    [projects],
  );

  return (
    <main className="mx-auto max-w-7xl space-y-6 pb-12">
      {/* Page heading */}
      <div className="flex flex-col gap-2 border-b border-zinc-200 pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-zinc-950 sm:text-3xl">
            Project Monitoring
          </h1>
          <p className="mt-1 text-sm text-zinc-500">
            Pantau progres survey, desain, revisi, dan persetujuan project.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex w-fit items-center gap-2 rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm font-medium text-zinc-600">
            <FolderKanban size={17} />
            {projects.length} Project
          </div>

          <button
            type="button"
            onClick={() => router.push("/project-monitoring/create")}
            className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-violet-700"
          >
            <Plus size={17} />
            Buat Project
          </button>
        </div>
      </div>

      {/* Search and filters */}
      <section className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400"
            />

            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Cari nama customer, project, alamat..."
              className="h-11 w-full rounded-xl border border-zinc-200 bg-white pl-10 pr-4 text-sm text-zinc-800 outline-none transition placeholder:text-zinc-400 focus:border-zinc-400 focus:ring-2 focus:ring-zinc-100"
            />
          </div>

          <div className="relative sm:w-60">
            <SlidersHorizontal
              size={16}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400"
            />

            <select
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value as ProjectStatus | "all")
              }
              className="h-11 w-full appearance-none rounded-xl border border-zinc-200 bg-white pl-10 pr-4 text-sm font-medium text-zinc-700 outline-none focus:border-zinc-400"
            >
              {statusOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-zinc-800">Daftar Project</h2>

          <p className="text-xs text-zinc-500">
            {filteredProjects.length} project ditemukan
          </p>
        </div>

        {/* Individual project cards */}
        {filteredProjects.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-1">
            {filteredProjects.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                onClick={(p) => router.push(`/project-monitoring/${p.id}`)}
              />
            ))}
          </div>
        ) : (
          <div className="flex min-h-56 flex-col items-center justify-center rounded-2xl border border-dashed border-zinc-300 bg-white px-6 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-zinc-100 text-zinc-400">
              <FolderKanban size={23} />
            </div>

            <h3 className="mt-4 text-sm font-bold text-zinc-800">
              Project tidak ditemukan
            </h3>

            <p className="mt-1 text-sm text-zinc-500">
              Coba gunakan kata kunci atau status yang berbeda.
            </p>
          </div>
        )}
      </section>
    </main>
  );
}
