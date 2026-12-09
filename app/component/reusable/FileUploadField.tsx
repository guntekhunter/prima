"use client";

import { useRef } from "react";
import { FileImage, FileText, Upload, X } from "lucide-react";

type Props = {
  files: File[];
  onChange: (files: File[]) => void;
  accept?: string;
  multiple?: boolean;
  title: string;
  description: string;
};

export default function FileUploadField({
  files,
  onChange,
  accept = "image/*",
  multiple = true,
  title,
  description,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);

  const addFiles = (incoming: FileList | null) => {
    if (!incoming) return;

    const next = Array.from(incoming);
    onChange(multiple ? [...files, ...next] : next.slice(0, 1));

    if (inputRef.current) {
      inputRef.current.value = "";
    }
  };

  return (
    <div className="space-y-3">
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        className="hidden"
        onChange={(e) => addFiles(e.target.files)}
      />

      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="flex min-h-36 w-full flex-col items-center justify-center rounded-xl border-2 border-dashed border-zinc-200 bg-zinc-50/60 p-5 text-center transition hover:border-violet-300 hover:bg-violet-50/30"
      >
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-violet-600 shadow-sm">
          <Upload size={20} />
        </span>

        <span className="mt-3 text-sm font-semibold text-zinc-800">
          {title}
        </span>

        <span className="mt-1 text-xs leading-5 text-zinc-500">
          {description}
        </span>
      </button>

      {files.length > 0 && (
        <div className="space-y-2">
          {files.map((file, index) => (
            <div
              key={`${file.name}-${file.lastModified}-${index}`}
              className="flex items-center gap-3 rounded-xl border border-zinc-200 p-3"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-zinc-100 text-zinc-500">
                {file.type.startsWith("image/") ? (
                  <FileImage size={18} />
                ) : (
                  <FileText size={18} />
                )}
              </div>

              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-zinc-800">
                  {file.name}
                </p>
                <p className="mt-1 text-xs text-zinc-400">
                  {(file.size / 1024 / 1024).toFixed(2)} MB
                </p>
              </div>

              <button
                type="button"
                onClick={() => onChange(files.filter((_, i) => i !== index))}
                className="rounded-lg p-2 text-zinc-400 hover:bg-rose-50 hover:text-rose-600"
                aria-label={`Hapus ${file.name}`}
              >
                <X size={16} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
