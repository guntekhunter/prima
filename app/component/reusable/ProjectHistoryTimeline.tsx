import {
  Camera,
  CheckCircle2,
  CirclePlus,
  Clock3,
  FileImage,
  History,
  MessageSquare,
  RefreshCw,
} from "lucide-react";

import type { ProjectHistoryItem } from "@/app/types/types";

type Props = {
  history: ProjectHistoryItem[];
};

const historyConfig = {
  created: {
    icon: CirclePlus,
    className: "bg-blue-50 text-blue-600",
  },
  survey: {
    icon: Camera,
    className: "bg-cyan-50 text-cyan-600",
  },
  design: {
    icon: FileImage,
    className: "bg-violet-50 text-violet-600",
  },
  revision: {
    icon: MessageSquare,
    className: "bg-rose-50 text-rose-600",
  },
  status: {
    icon: RefreshCw,
    className: "bg-amber-50 text-amber-600",
  },
};

export default function ProjectHistoryTimeline({ history }: Props) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
          <History size={20} />
        </div>

        <div>
          <h2 className="font-semibold text-slate-900">Project History</h2>
          <p className="mt-1 text-xs text-slate-500">
            Riwayat aktivitas project
          </p>
        </div>
      </div>

      <div className="mt-6">
        {history.length === 0 ? (
          <div className="py-8 text-center">
            <Clock3 className="mx-auto text-slate-300" size={28} />
            <p className="mt-3 text-sm text-slate-500">
              Belum ada aktivitas project.
            </p>
          </div>
        ) : (
          <div className="space-y-0">
            {history.map((item, index) => {
              const config = historyConfig[item.type];
              const Icon = config.icon;
              const isLast = index === history.length - 1;

              return (
                <div key={item.id} className="flex gap-3">
                  <div className="flex flex-col items-center">
                    <div
                      className={`z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${config.className}`}
                    >
                      <Icon size={16} />
                    </div>

                    {!isLast && (
                      <div className="my-1 min-h-8 w-px flex-1 bg-slate-200" />
                    )}
                  </div>

                  <div className={`min-w-0 flex-1 ${isLast ? "pb-0" : "pb-6"}`}>
                    <h3 className="text-sm font-semibold leading-5 text-slate-800">
                      {item.title}
                    </h3>

                    <p className="mt-1 text-xs leading-5 text-slate-500">
                      {item.description}
                    </p>

                    <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-slate-400">
                      <span>{item.user}</span>
                      <span>·</span>
                      <span>{item.date}</span>
                      <span>·</span>
                      <span>{item.time}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="mt-5 border-t border-slate-100 pt-4">
        <div className="flex items-center gap-2 text-xs text-slate-400">
          <CheckCircle2 size={14} />
          Semua aktivitas ditampilkan berdasarkan waktu.
        </div>
      </div>
    </section>
  );
}
