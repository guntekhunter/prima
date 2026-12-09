"use client";

import { useMemo, useState } from "react";
import { Search, SlidersHorizontal, FolderKanban } from "lucide-react";

import ProjectCard, { Project } from "../reusable/ProjectCard";

import type { ProjectStatus } from "../reusable/ProjectStatusBadge";

const mockProjects: Project[] = [
  {
    id: "PRJ-001",
    customerName: "Ilhamuddin",
    projectName: "Interior Ruang Tamu",
    address: "Jl. AP Pettarani, Makassar, Sulawesi Selatan",
    nominal: 12500000,
    status: "design_in_progress",
    createdAt: "2026-12-01",
  },
  {
    id: "PRJ-002",
    customerName: "Agung Haeruddin",
    projectName: "Kitchen Set Minimalis",
    address: "Jl. Perintis Kemerdekaan, Makassar, Sulawesi Selatan",
    nominal: 18500000,
    status: "revision_requested",
    createdAt: "2026-12-02",
  },
  {
    id: "PRJ-003",
    customerName: "Andi Rahmat",
    projectName: "Kamar Tidur Utama",
    address: "Jl. Sultan Alauddin, Makassar, Sulawesi Selatan",
    nominal: 9500000,
    status: "pending_survey",
    createdAt: "2026-12-03",
  },
  {
    id: "PRJ-004",
    customerName: "Nur Aisyah",
    projectName: "Interior Ruang Keluarga",
    address: "Jl. Urip Sumoharjo, Makassar, Sulawesi Selatan",
    nominal: 22000000,
    status: "approved",
    createdAt: "2026-12-04",
  },
  {
    id: "PRJ-005",
    customerName: "Muhammad Fajar",
    projectName: "Backdrop TV dan Panel Dinding",
    address: "Jl. Hertasning, Makassar, Sulawesi Selatan",
    nominal: 7800000,
    status: "pending_design",
    createdAt: "2026-12-05",
  },
  {
    id: "PRJ-006",
    customerName: "Siti Rahma",
    projectName: "Lemari dan Interior Kamar",
    address: "Jl. Toddopuli, Makassar, Sulawesi Selatan",
    nominal: 15000000,
    status: "design_submitted",
    createdAt: "2026-12-06",
  },
];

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
  const [projects] = useState<Project[]>(mockProjects);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<ProjectStatus | "all">(
    "all",
  );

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

        <div className="inline-flex w-fit items-center gap-2 rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm font-medium text-zinc-600">
          <FolderKanban size={17} />
          {projects.length} Project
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
              <ProjectCard key={project.id} project={project} />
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
