"use client";

import { useState } from "react";
import { CheckCircle2, Clock3, FileImage, History } from "lucide-react";

import type { ProjectDesign } from "@/app/types/types";
import FileUploadField from "./FileUploadField";
import { uploadProjectDesign } from "@/app/fetch/add/fetch";

type Props = {
  designs: ProjectDesign[];
  projectId?: string;
  onUploaded?: () => Promise<void> | void;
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

export default function ProjectDesignGallery({
  designs,
  projectId,
  onUploaded,
}: Props) {
  const [designFiles, setDesignFiles] = useState<File[]>([]);
  const [revisionNotes, setRevisionNotes] = useState("");
  const [uploadingDesign, setUploadingDesign] = useState(false);

  const handleUpload = async () => {
    if (!projectId || designFiles.length === 0) return;
    setUploadingDesign(true);
    try {
      const formData = new FormData();
      formData.append("projectId", projectId);
      formData.append("revisionNotes", revisionNotes);
      for (const file of designFiles) {
        formData.append("files", file);
      }
      await uploadProjectDesign(formData);
      setDesignFiles([]);
      setRevisionNotes("");
      await onUploaded?.();
    } catch (err: any) {
      alert(err?.response?.data?.error || "Gagal mengunggah desain.");
    } finally {
      setUploadingDesign(false);
    }
  };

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

      {projectId && (
        <div className="mt-5 space-y-3 rounded-xl border border-slate-100 bg-slate-50/60 p-4">
          <FileUploadField
            files={designFiles}
            onChange={setDesignFiles}
            accept="image/*"
            multiple
            title="Upload Desain Baru"
            description="Silahkan Upload hasil desain disini"
          />
          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              type="text"
              value={revisionNotes}
              onChange={(e) => setRevisionNotes(e.target.value)}
              placeholder="Catatan revisi / versi desain (opsional)"
              className="flex-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-violet-500"
            />
            <button
              type="button"
              disabled={uploadingDesign || designFiles.length === 0}
              onClick={handleUpload}
              className="inline-flex items-center justify-center rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {uploadingDesign ? "Mengunggah..." : "Upload Desain"}
            </button>
          </div>
        </div>
      )}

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

                {/* <div className="flex flex-wrap gap-2">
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
                </div> */}
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
