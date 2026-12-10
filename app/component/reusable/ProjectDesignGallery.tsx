import { CheckCircle2, Clock3, FileImage, History } from "lucide-react";

import type { ProjectDesign } from "@/app/types/types";

type Props = {
  designs: ProjectDesign[];
};

function getDesignStatusClass(status: string) {
  if (status === "Disetujui") {
    return "border-emerald-200 bg-emerald-50 text-emerald-700";
  }

  if (status === "Perlu revisi") {
    return "border-rose-200 bg-rose-50 text-rose-700";
  }

  if (status === "Menunggu review") {
    return "border-amber-200 bg-amber-50 text-amber-700";
  }

  return "border-slate-200 bg-slate-50 text-slate-500";
}

export default function ProjectDesignGallery({ designs }: Props) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
          <FileImage size={20} />
        </div>

        <div>
          <h2 className="font-semibold text-slate-900">Design Project</h2>
          <p className="mt-1 text-xs text-slate-500">
            Semua versi desain yang telah diunggah
          </p>
        </div>
      </div>

      <div className="mt-5 space-y-4">
        {designs.map((design) => (
          <article
            key={design.id}
            className="overflow-hidden rounded-xl border border-slate-200"
          >
            <div className="grid grid-cols-1 sm:grid-cols-[180px_minmax(0,1fr)]">
              <div className="relative aspect-[4/3] overflow-hidden bg-slate-100 sm:aspect-auto sm:min-h-[160px]">
                <img
                  src={design.image}
                  alt={design.title}
                  className="absolute inset-0 h-full w-full object-cover"
                />

                <span className="absolute left-3 top-3 rounded-lg bg-white/95 px-2.5 py-1 text-xs font-bold text-slate-700 shadow-sm">
                  V{design.version}
                </span>
              </div>

              <div className="flex min-w-0 flex-col justify-between gap-4 p-4">
                <div>
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <h3 className="font-semibold text-slate-900">
                      {design.title}
                    </h3>

                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-2 py-1 text-[11px] font-medium ${getDesignStatusClass(design.status)}`}
                    >
                      {design.status === "Disetujui" ? (
                        <CheckCircle2 size={12} />
                      ) : (
                        <Clock3 size={12} />
                      )}
                      {design.status}
                    </span>
                  </div>

                  <p className="mt-2 text-xs text-slate-500">
                    Diunggah oleh {design.uploadedBy}
                  </p>

                  <p className="mt-1 text-xs text-slate-400">{design.date}</p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    className="inline-flex h-9 items-center gap-2 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                  >
                    <FileImage size={14} />
                    Lihat Desain
                  </button>

                  <button
                    type="button"
                    className="inline-flex h-9 items-center gap-2 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                  >
                    <History size={14} />
                    Riwayat Versi
                  </button>
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
