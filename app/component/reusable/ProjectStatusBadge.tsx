import {
  ClipboardList,
  Camera,
  PencilRuler,
  MessageSquare,
  CheckCircle2,
  Clock3,
} from "lucide-react";

export type ProjectStatus =
  | "pending_survey"
  | "survey_in_progress"
  | "pending_design"
  | "design_in_progress"
  | "revision_requested"
  | "design_submitted"
  | "approved";

const statusConfig: Record<
  ProjectStatus,
  { label: string; className: string; icon: typeof Clock3 }
> = {
  pending_survey: {
    label: "Menunggu Survey",
    className: "bg-amber-50 text-amber-700 border-amber-200",
    icon: Clock3,
  },
  survey_in_progress: {
    label: "Survey Berlangsung",
    className: "bg-blue-50 text-blue-700 border-blue-200",
    icon: Camera,
  },
  pending_design: {
    label: "Menunggu Desain",
    className: "bg-violet-50 text-violet-700 border-violet-200",
    icon: ClipboardList,
  },
  design_in_progress: {
    label: "Desain Dikerjakan",
    className: "bg-sky-50 text-sky-700 border-sky-200",
    icon: PencilRuler,
  },
  revision_requested: {
    label: "Perlu Revisi",
    className: "bg-rose-50 text-rose-700 border-rose-200",
    icon: MessageSquare,
  },
  design_submitted: {
    label: "Menunggu Persetujuan",
    className: "bg-indigo-50 text-indigo-700 border-indigo-200",
    icon: Clock3,
  },
  approved: {
    label: "Disetujui",
    className: "bg-emerald-50 text-emerald-700 border-emerald-200",
    icon: CheckCircle2,
  },
};

export default function ProjectStatusBadge({
  status,
}: {
  status: ProjectStatus;
}) {
  const config = statusConfig[status];
  const Icon = config.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-medium ${config.className}`}
    >
      <Icon size={13} />
      {config.label}
    </span>
  );
}
