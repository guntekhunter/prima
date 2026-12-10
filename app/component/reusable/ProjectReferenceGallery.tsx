import { Image as ImageIcon } from "lucide-react";

import type { ProjectReference } from "@/app/types/types";

type Props = {
  references: ProjectReference[];
};

export default function ProjectReferenceGallery({ references }: Props) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
          <ImageIcon size={20} />
        </div>

        <div>
          <h2 className="font-semibold text-slate-900">Design References</h2>
          <p className="mt-1 text-xs text-slate-500">
            Inspirasi desain dari customer
          </p>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {references.map((reference) => (
          <div
            key={reference.id}
            className="overflow-hidden rounded-xl border border-slate-200"
          >
            <div className="aspect-[4/3] overflow-hidden bg-slate-100">
              <img
                src={reference.image}
                alt={reference.title}
                className="h-full w-full object-cover transition duration-300 hover:scale-105"
              />
            </div>

            <div className="p-3">
              <p className="text-sm font-semibold text-slate-800">
                {reference.title}
              </p>
              <p className="mt-1 text-xs text-slate-400">Referensi customer</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
