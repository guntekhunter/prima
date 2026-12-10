import { MapPin, ArrowUpRight, CalendarDays } from "lucide-react";
import ProjectStatusBadge, { type ProjectStatus } from "./ProjectStatusBadge";

export type Project = {
  id: string;
  invoiceNumber?: string;
  customerName: string;
  projectName: string;
  address: string;
  nominal: number;
  status: ProjectStatus;
  createdAt: string;
};

type ProjectCardProps = {
  project: Project;
  onClick?: (project: Project) => void;
};

const formatMoney = (amount: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);

export default function ProjectCard({ project, onClick }: ProjectCardProps) {
  const openMap = () => {
    const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      project.address,
    )}`;

    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <article className="group rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm transition-all hover:border-zinc-300 hover:shadow-md">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1 space-y-1.5">
          <p className="text-xs font-medium text-zinc-400">
            {project.invoiceNumber || `Project #${project.id}`}
          </p>

          <h3 className="truncate text-base font-bold text-zinc-900">
            {project.customerName}
          </h3>

          <p className="text-sm text-zinc-500">{project.projectName}</p>
        </div>

        <div className="shrink-0 text-right">
          <ProjectStatusBadge status={project.status} />

          <p className="mt-2 text-sm font-bold text-zinc-900">
            {formatMoney(project.nominal)}
          </p>
        </div>
      </div>

      <div className="my-4 border-t border-zinc-100" />

      <div className="flex items-start gap-2.5">
        <MapPin size={17} className="mt-0.5 shrink-0 text-rose-500" />

        <p className="flex-1 text-sm leading-5 text-zinc-600">
          {project.address}
        </p>

        <button
          type="button"
          onClick={openMap}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-zinc-200 px-3 py-2 text-xs font-semibold text-zinc-700 transition hover:bg-zinc-50"
          aria-label={`Lihat lokasi ${project.customerName} di Google Maps`}
        >
          <MapPin size={14} />
          Maps
          <ArrowUpRight size={13} />
        </button>
      </div>

      <div className="mt-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 text-xs text-zinc-400">
          <CalendarDays size={14} />
          <span>
            Dibuat{" "}
            {new Date(project.createdAt).toLocaleDateString("id-ID", {
              day: "numeric",
              month: "short",
              year: "numeric",
            })}
          </span>
        </div>

        {onClick && (
          <button
            type="button"
            onClick={() => onClick(project)}
            className="inline-flex items-center gap-1 text-sm font-semibold text-zinc-800 transition hover:text-violet-600"
          >
            Detail Project
            <ArrowUpRight size={15} />
          </button>
        )}
      </div>
    </article>
  );
}
