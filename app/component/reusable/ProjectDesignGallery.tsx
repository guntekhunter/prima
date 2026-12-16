"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Clock3, FileImage, History } from "lucide-react";

import type { ProjectDesign, ProjectRoom } from "@/app/types/types";
import FileUploadField from "./FileUploadField";
import { uploadProjectDesign } from "@/app/fetch/add/fetch";
import ModalImage from "./modal/ModalImage";

type DesignWithRoom = ProjectDesign & {
  roomId?: string | null;
  parentDesignId?: string | null;
  notes?: string;
};

type Props = {
  designs: DesignWithRoom[];
  rooms?: ProjectRoom[];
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
  rooms = [],
  projectId,
  onUploaded,
}: Props) {
  const [designFiles, setDesignFiles] = useState<File[]>([]);
  const [selectedRoomId, setSelectedRoomId] = useState("");
  const [revisionNotes, setRevisionNotes] = useState("");
  const [uploadingDesign, setUploadingDesign] = useState(false);

  const [activeParentId, setActiveParentId] = useState<string | null>(null);
  const [nextVersionFiles, setNextVersionFiles] = useState<File[]>([]);
  const [nextVersionNotes, setNextVersionNotes] = useState("");
  const [uploadingNext, setUploadingNext] = useState(false);
  const [previewImage, setPreviewImage] = useState<{
    src: string;
    alt: string;
  } | null>(null);

  useEffect(() => {
    if (!selectedRoomId && rooms.length > 0) {
      setSelectedRoomId(rooms[0].id);
    }
  }, [rooms, selectedRoomId]);

  const handleUpload = async () => {
    if (!projectId || designFiles.length === 0) return;
    setUploadingDesign(true);
    try {
      const formData = new FormData();
      formData.append("projectId", projectId);
      if (selectedRoomId) {
        formData.append("roomId", selectedRoomId);
      }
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

  const handleUploadNextVersion = async (
    parentId: string,
    roomId?: string | null,
  ) => {
    if (!projectId || nextVersionFiles.length === 0) return;
    setUploadingNext(true);
    try {
      const formData = new FormData();
      formData.append("projectId", projectId);
      formData.append("parentDesignId", parentId);
      if (roomId) {
        formData.append("roomId", roomId);
      }
      formData.append("revisionNotes", nextVersionNotes);
      for (const file of nextVersionFiles) {
        formData.append("files", file);
      }
      await uploadProjectDesign(formData);
      setNextVersionFiles([]);
      setNextVersionNotes("");
      setActiveParentId(null);
      await onUploaded?.();
    } catch (err: any) {
      alert(err?.response?.data?.error || "Gagal mengunggah versi baru.");
    } finally {
      setUploadingNext(false);
    }
  };

  const groups =
    rooms.length > 0
      ? [
          ...rooms.map((room) => ({
            key: room.id,
            label: room.name,
            items: designs.filter((d) => d.roomId === room.id),
          })),
          ...(designs.some((d) => !d.roomId)
            ? [
                {
                  key: "unassigned",
                  label: "Desain Umum",
                  items: designs.filter((d) => !d.roomId),
                },
              ]
            : []),
        ]
      : [{ key: "all", label: "", items: designs }];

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
            {rooms.length > 0 && (
              <select
                value={selectedRoomId}
                onChange={(e) => setSelectedRoomId(e.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-violet-500 sm:w-52"
              >
                <option value="">Umum (Semua Ruangan)</option>
                {rooms.map((room) => (
                  <option key={room.id} value={room.id}>
                    {room.name}
                  </option>
                ))}
              </select>
            )}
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

      <div className="mt-5 space-y-6">
        {groups.map((group) => (
          <div key={group.key} className="space-y-3">
            {group.label && (
              <h3 className="text-sm font-semibold text-slate-700">
                {group.label} ({group.items.length})
              </h3>
            )}
            {group.items.length === 0 ? (
              <p className="rounded-xl border border-dashed border-slate-200 px-4 py-3 text-xs text-slate-400">
                Belum ada desain untuk ruangan ini.
              </p>
            ) : (
              <div className="space-y-4">
                {(() => {
                  const threads = new Map<string, DesignWithRoom[]>();
                  for (const d of group.items) {
                    const rootId = d.parentDesignId ?? d.id;
                    const list = threads.get(rootId) ?? [];
                    list.push(d);
                    threads.set(rootId, list);
                  }

                  return Array.from(threads.entries()).map(
                    ([rootId, versions]) => {
                      const sorted = [...versions].sort((a, b) => {
                        const va =
                          Number(String(a.version).replace(/\D/g, "")) || 0;
                        const vb =
                          Number(String(b.version).replace(/\D/g, "")) || 0;
                        return vb - va;
                      });
                      const latest = sorted[0];

                      return (
                        <article
                          key={rootId}
                          className="overflow-hidden rounded-xl border border-slate-200 p-4"
                        >
                          <div className="flex flex-col gap-4">
                            <div className="flex gap-3 overflow-x-auto pb-1">
                              {sorted.map((ver) => (
                                <div
                                  key={ver.id}
                                  className="relative aspect-[4/3] w-44 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-100"
                                >
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setPreviewImage({
                                        src: ver.image,
                                        alt: ver.title,
                                      })
                                    }
                                    aria-label={`Lihat gambar ${ver.title}`}
                                    className="h-full w-full cursor-zoom-in"
                                  >
                                    <img
                                      src={ver.image}
                                      alt={ver.title}
                                      className="h-full w-full object-cover transition duration-200 hover:scale-105"
                                    />
                                  </button>

                                  <span className="absolute left-2 top-2 rounded-md bg-white/95 px-2 py-0.5 text-xs font-bold text-slate-700 shadow-sm">
                                    {ver.version}
                                  </span>
                                </div>
                              ))}
                            </div>

                            <div className="flex min-w-0 flex-col justify-between gap-4">
                              <div>
                                <div className="flex flex-wrap items-start justify-between gap-2">
                                  <h3 className="font-semibold text-slate-900">
                                    {latest.title}
                                  </h3>

                                  <span
                                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${getDesignStatusClass(
                                      latest.status,
                                    )}`}
                                  >
                                    {latest.status === "Disetujui" ? (
                                      <CheckCircle2 size={13} />
                                    ) : (
                                      <Clock3 size={13} />
                                    )}
                                    {latest.status}
                                  </span>
                                </div>

                                {latest.notes && (
                                  <p className="mt-1.5 text-xs text-slate-600">
                                    {latest.notes}
                                  </p>
                                )}

                                <p className="mt-2 text-xs text-slate-500">
                                  Diunggah oleh {latest.uploadedBy} -{" "}
                                  {sorted.length} versi
                                </p>

                                <p className="mt-1 text-xs text-slate-400">
                                  {latest.date}
                                </p>
                              </div>

                              {projectId && (
                                <div className="space-y-3">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      if (activeParentId === rootId) {
                                        setActiveParentId(null);
                                      } else {
                                        setActiveParentId(rootId);
                                        setNextVersionFiles([]);
                                        setNextVersionNotes("");
                                      }
                                    }}
                                    className="inline-flex h-9 items-center gap-2 rounded-lg border border-violet-200 bg-violet-50 px-3 text-xs font-semibold text-violet-700 transition hover:bg-violet-100"
                                  >
                                    <History size={14} />
                                    {activeParentId === rootId
                                      ? "Batal Upload Versi"
                                      : "Upload Versi Baru"}
                                  </button>

                                  {activeParentId === rootId && (
                                    <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
                                      <FileUploadField
                                        files={nextVersionFiles}
                                        onChange={setNextVersionFiles}
                                        accept="image/*"
                                        multiple={false}
                                        title="Upload Versi Berikutnya"
                                        description="Pilih gambar versi terbaru untuk desain ini."
                                      />
                                      <div className="flex flex-col gap-2 sm:flex-row">
                                        <input
                                          type="text"
                                          value={nextVersionNotes}
                                          onChange={(e) =>
                                            setNextVersionNotes(e.target.value)
                                          }
                                          placeholder="Catatan revisi (opsional)"
                                          className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 outline-none focus:border-violet-500"
                                        />
                                        <button
                                          type="button"
                                          disabled={
                                            uploadingNext ||
                                            nextVersionFiles.length === 0
                                          }
                                          onClick={() =>
                                            handleUploadNextVersion(
                                              rootId,
                                              latest.roomId,
                                            )
                                          }
                                          className="inline-flex items-center justify-center rounded-xl bg-violet-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-50"
                                        >
                                          {uploadingNext
                                            ? "Mengunggah..."
                                            : "Simpan Versi"}
                                        </button>
                                      </div>
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>
                          </div>
                        </article>
                      );
                    },
                  );
                })()}
              </div>
            )}
          </div>
        ))}
      </div>
      <ModalImage
        src={previewImage?.src ?? null}
        alt={previewImage?.alt}
        onClose={() => setPreviewImage(null)}
      />
    </section>
  );
}
