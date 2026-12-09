"use client";

import { Building2, ChevronDown } from "lucide-react";

export type BranchOption = {
  id: string;
  name: string;
};

type Props = {
  branches: BranchOption[];
  value: string;
  onChange: (branchId: string) => void;
};

export default function BranchSelector({
  branches,
  value,
  onChange,
}: Props) {
  return (
    <div className="space-y-2">
      <label
        htmlFor="project-branch"
        className="text-sm font-semibold text-zinc-700"
      >
        Cabang Project <span className="text-rose-500">*</span>
      </label>

      <div className="relative">
        <Building2
          size={18}
          className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400"
        />

        <select
          id="project-branch"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          required
          className="h-12 w-full appearance-none rounded-xl border border-zinc-200 bg-white pl-11 pr-10 text-sm text-zinc-800 outline-none transition focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
        >
          <option value="" disabled>
            Pilih cabang project
          </option>

          {branches.map((branch) => (
            <option key={branch.id} value={branch.id}>
              {branch.name}
            </option>
          ))}
        </select>

        <ChevronDown
          size={18}
          className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-zinc-400"
        />
      </div>

      <p className="text-xs leading-5 text-zinc-500">
        Pilih cabang yang bertanggung jawab atas project ini.
      </p>
    </div>
  );
}