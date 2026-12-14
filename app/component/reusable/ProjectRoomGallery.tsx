import { Camera, Maximize2, Ruler } from "lucide-react";

import type { ProjectRoom } from "@/app/types/types";

type Props = {
  rooms: ProjectRoom[];
};

export default function ProjectRoomGallery({ rooms }: Props) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <Camera size={20} />
          </div>

          <div>
            <h2 className="font-semibold text-slate-900">
              Survey & Foto Dinding
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Dokumentasi setiap ruangan dan dinding
            </p>
          </div>
        </div>

        <span className="shrink-0 rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-semibold text-slate-600">
          {rooms.length} Ruangan
        </span>
      </div>

      <div className="mt-6 space-y-6">
        {rooms.map((room) => (
          <div key={room.id} className="rounded-xl border border-slate-200 p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <h3 className="font-semibold text-slate-900">{room.name}</h3>
                <p className="mt-1 text-sm text-slate-500">{room.notes}</p>
              </div>

              <span className="inline-flex w-fit items-center gap-1.5 rounded-lg bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-600">
                <Ruler size={13} />
                {room.dimensions}
              </span>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 2xl:grid-cols-3">
              {room.walls.map((wall, index) => (
                <div
                  key={`${wall.name}-${index}`}
                  className="group overflow-hidden rounded-xl border border-slate-200"
                >
                  <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
                    <img
                      src={wall.image}
                      alt={`Foto ${wall.name} - ${room.name}`}
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    />

                    <span className="absolute left-3 top-3 rounded-lg bg-black/60 px-2.5 py-1 text-xs font-medium text-white backdrop-blur">
                      {wall.name}
                    </span>

                    <button
                      type="button"
                      aria-label={`Lihat foto ${wall.name}`}
                      className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-lg bg-white/90 text-slate-700 opacity-0 transition group-hover:opacity-100"
                    >
                      <Maximize2 size={15} />
                    </button>
                  </div>

                  <div className="flex items-center justify-between gap-2 p-3">
                    <span className="text-sm font-semibold text-slate-800">
                      {wall.name}
                    </span>
                    <span className="text-xs text-slate-500">
                      {wall.dimensions}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
