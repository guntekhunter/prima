"use client";

import { useEffect } from "react";
import { X, ZoomIn, Download } from "lucide-react";

type Props = {
  src: string | null;
  alt?: string;
  onClose: () => void;
};

export default function ModalImage({
  src,
  alt = "Preview gambar",
  onClose,
}: Props) {
  const handleDownloadPNG = async () => {
    if (!src) return;

    try {
      const pngUrl = src.replace("/image/upload/", "/image/upload/f_png/");

      const response = await fetch(pngUrl);

      if (!response.ok) {
        throw new Error("Gagal mengambil gambar PNG.");
      }

      const blob = await response.blob();
      const downloadUrl = URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = downloadUrl;
      link.download = `${alt.replace(/[^a-z0-9]/gi, "_").toLowerCase()}.png`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      URL.revokeObjectURL(downloadUrl);
    } catch (error) {
      console.error("Download PNG gagal:", error);
      alert("Gagal mengunduh PNG. Silakan coba lagi.");
    }
  };

  useEffect(() => {
    if (!src) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [src, onClose]);

  if (!src) return null;

  return (
    <div
      className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-black/85 px-4 py-20 backdrop-blur-md"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Pratinjau gambar"
    >
      {/* Close button */}
      <button
        type="button"
        onClick={onClose}
        aria-label="Tutup pratinjau gambar"
        className="fixed right-4 top-4 z-[10000] flex h-12 w-12 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white shadow-lg backdrop-blur-md transition hover:rotate-90 hover:bg-white/20 active:scale-95 sm:right-6 sm:top-6"
      >
        <X size={24} strokeWidth={2.5} />
      </button>

      {/* Image preview */}
      <div
        className="flex min-h-0 w-full flex-1 items-center justify-center"
        onClick={(event) => event.stopPropagation()}
      >
        <img
          src={src}
          alt={alt}
          className="max-h-full max-w-full rounded-xl object-contain shadow-2xl"
        />
      </div>

      {/* Download action */}
      <div
        className="mt-5 flex w-full shrink-0 justify-center"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          onClick={handleDownloadPNG}
          className="group inline-flex min-h-12 items-center justify-center gap-3 rounded-2xl bg-white px-7 py-3 text-sm font-bold text-slate-900 shadow-[0_8px_30px_rgba(0,0,0,0.25)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-violet-50 hover:shadow-[0_12px_35px_rgba(139,92,246,0.25)] active:translate-y-0 active:scale-[0.98]"
        >
          <span className="flex flex-col items-start">
            <span>Download</span>
          </span>
        </button>
      </div>
    </div>
  );
}
