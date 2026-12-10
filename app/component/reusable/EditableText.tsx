"use client";

import { useState, useEffect } from "react";
import { Check, Pencil, X } from "lucide-react";

type EditableTextProps = {
  value: string | number;
  onSave: (newValue: string) => Promise<void> | void;
  type?: "text" | "number";
  formatDisplay?: (value: string | number) => string;
  placeholder?: string;
  className?: string;
  inputClassName?: string;
};

export default function EditableText({
  value,
  onSave,
  type = "text",
  formatDisplay,
  placeholder = "Klik untuk edit",
  className = "",
  inputClassName = "",
}: EditableTextProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(String(value ?? ""));
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!editing) {
      setDraft(String(value ?? ""));
    }
  }, [value, editing]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSave(draft);
      setEditing(false);
    } catch (err) {
      console.error("Failed to save:", err);
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setDraft(String(value ?? ""));
    setEditing(false);
  };

  if (editing) {
    return (
      <div className="inline-flex items-center gap-1.5">
        <input
          type={type}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              handleSave();
            } else if (e.key === "Escape") {
              handleCancel();
            }
          }}
          autoFocus
          disabled={saving}
          className={`w-40 rounded-lg border border-violet-300 bg-white px-2.5 py-1 text-sm font-semibold text-slate-900 outline-none focus:border-violet-500 ${inputClassName}`}
        />
        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          aria-label="Simpan"
          className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-violet-600 text-white transition hover:bg-violet-700 disabled:opacity-50"
        >
          <Check size={14} />
        </button>
        <button
          type="button"
          onClick={handleCancel}
          disabled={saving}
          aria-label="Batal"
          className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50"
        >
          <X size={14} />
        </button>
      </div>
    );
  }

  const displayText = formatDisplay
    ? formatDisplay(value)
    : String(value || placeholder);

  return (
    <button
      type="button"
      onClick={() => setEditing(true)}
      className={`group inline-flex items-center gap-1.5 rounded-md text-left transition hover:text-violet-700 ${className}`}
      title="Klik untuk mengubah"
    >
      <span>{displayText}</span>
      <Pencil
        size={13}
        className="text-slate-400 opacity-0 transition group-hover:opacity-100"
      />
    </button>
  );
}
