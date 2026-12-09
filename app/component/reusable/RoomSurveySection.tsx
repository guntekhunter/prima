"use client";

import { useEffect, useRef, useState } from "react";
import { Camera, Plus, Trash2, X, ImagePlus } from "lucide-react";

export type WallDraft = {
  id: string;
  name: string;
  files: File[];
};

export type RoomDraft = {
  id: string;
  name: string;
  notes: string;
  walls: WallDraft[];
};

type Props = {
  rooms: RoomDraft[];
  onChange: (rooms: RoomDraft[]) => void;
};

const createWall = (): WallDraft => ({
  id: crypto.randomUUID(),
  name: "",
  files: [],
});

export default function RoomSurveySection({ rooms, onChange }: Props) {
  const updateRoom = (id: string, patch: Partial<RoomDraft>) => {
    onChange(
      rooms.map((room) => (room.id === id ? { ...room, ...patch } : room)),
    );
  };

  const addRoom = () => {
    onChange([
      ...rooms,
      {
        id: crypto.randomUUID(),
        name: "",
        notes: "",
        walls: [createWall()],
      },
    ]);
  };

  const removeRoom = (id: string) => {
    onChange(rooms.filter((room) => room.id !== id));
  };

  const updateWall = (
    roomId: string,
    wallId: string,
    patch: Partial<WallDraft>,
  ) => {
    onChange(
      rooms.map((room) =>
        room.id === roomId
          ? {
              ...room,
              walls: room.walls.map((wall) =>
                wall.id === wallId ? { ...wall, ...patch } : wall,
              ),
            }
          : room,
      ),
    );
  };

  const addWall = (roomId: string) => {
    onChange(
      rooms.map((room) =>
        room.id === roomId
          ? { ...room, walls: [...room.walls, createWall()] }
          : room,
      ),
    );
  };

  const removeWall = (roomId: string, wallId: string) => {
    onChange(
      rooms.map((room) =>
        room.id === roomId
          ? {
              ...room,
              walls: room.walls.filter((wall) => wall.id !== wallId),
            }
          : room,
      ),
    );
  };

  return (
    <div className="space-y-5">
      {rooms.map((room, index) => (
        <div
          key={room.id}
          className="rounded-xl border border-zinc-200 p-4 sm:p-5"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-violet-600">
                Ruangan {index + 1}
              </p>
              <h3 className="mt-1 text-sm font-bold text-zinc-900">
                Detail survey ruangan
              </h3>
            </div>

            <button
              type="button"
              onClick={() => removeRoom(room.id)}
              className="flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50"
            >
              <Trash2 size={14} />
              Hapus
            </button>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <label className="text-sm font-medium text-zinc-700">
                Nama ruangan
              </label>
              <input
                value={room.name}
                onChange={(e) => updateRoom(room.id, { name: e.target.value })}
                placeholder="Contoh: Ruang tamu"
                className="h-11 w-full rounded-xl border border-zinc-200 px-3 text-sm outline-none focus:border-violet-400"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-zinc-700">
                Catatan ruangan
              </label>
              <input
                value={room.notes}
                onChange={(e) => updateRoom(room.id, { notes: e.target.value })}
                placeholder="Ukuran, kondisi, kebutuhan khusus..."
                className="h-11 w-full rounded-xl border border-zinc-200 px-3 text-sm outline-none focus:border-violet-400"
              />
            </div>
          </div>

          <div className="mt-5 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h4 className="text-sm font-semibold text-zinc-800">
                  Foto setiap dinding
                </h4>
                <p className="mt-1 text-xs text-zinc-500">
                  Tambahkan foto depan, kiri, kanan, belakang, atau bagian lain.
                </p>
              </div>

              <button
                type="button"
                onClick={() => addWall(room.id)}
                className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-zinc-200 px-3 py-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-50"
              >
                <Plus size={14} />
                Tambah dinding
              </button>
            </div>

            {room.walls.map((wall, wallIndex) => (
              <WallPhotoField
                key={wall.id}
                wall={wall}
                index={wallIndex}
                onChange={(patch) => updateWall(room.id, wall.id, patch)}
                onRemove={() => removeWall(room.id, wall.id)}
              />
            ))}
          </div>
        </div>
      ))}

      <button
        type="button"
        onClick={addRoom}
        className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-violet-300 bg-violet-50/40 px-4 py-4 text-sm font-semibold text-violet-700 transition hover:bg-violet-50"
      >
        <Plus size={17} />
        Tambah ruangan
      </button>
    </div>
  );
}

function WallPhotoField({
  wall,
  index,
  onChange,
  onRemove,
}: {
  wall: WallDraft;
  index: number;
  onChange: (patch: Partial<WallDraft>) => void;
  onRemove: () => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);

  const addFiles = (fileList: FileList | null) => {
    if (!fileList) return;

    onChange({
      files: [...wall.files, ...Array.from(fileList)],
    });

    if (inputRef.current) inputRef.current.value = "";
  };

  return (
    <div className="rounded-xl border border-zinc-200 p-3">
      <div className="flex flex-wrap items-center gap-2">
        <Camera size={16} className="text-zinc-400" />

        <input
          value={wall.name}
          onChange={(e) => onChange({ name: e.target.value })}
          placeholder={`Nama dinding ${index + 1}, misalnya Dinding kiri`}
          className="h-9 min-w-0 flex-1 rounded-lg border border-zinc-200 px-3 text-sm outline-none focus:border-violet-400"
        />

        <button
          type="button"
          onClick={onRemove}
          className="rounded-lg p-2 text-zinc-400 hover:bg-rose-50 hover:text-rose-600"
          aria-label="Hapus dinding"
        >
          <X size={16} />
        </button>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => addFiles(e.target.files)}
      />

      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-zinc-200 px-3 py-3 text-xs font-semibold text-zinc-600 hover:border-violet-300 hover:bg-violet-50/40"
      >
        <ImagePlus size={15} />
        Upload foto dinding
      </button>

      {wall.files.length > 0 && (
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
          {wall.files.map((file, fileIndex) => (
            <WallImagePreview
              key={`${file.name}-${file.lastModified}-${fileIndex}`}
              file={file}
              onRemove={() =>
                onChange({
                  files: wall.files.filter((_, i) => i !== fileIndex),
                })
              }
            />
          ))}
        </div>
      )}
    </div>
  );
}

function WallImagePreview({
  file,
  onRemove,
}: {
  file: File;
  onRemove: () => void;
}) {
  const previewUrl = useObjectUrl(file);

  return (
    <div className="relative overflow-hidden rounded-lg border border-zinc-200">
      {previewUrl ? (
        <img
          src={previewUrl}
          alt={file.name}
          className="h-24 w-full object-cover"
        />
      ) : (
        <div className="flex h-24 items-center justify-center bg-zinc-50">
          <ImagePlus size={20} className="text-zinc-400" />
        </div>
      )}

      <button
        type="button"
        onClick={onRemove}
        className="absolute right-1 top-1 rounded-md bg-white/90 p-1 text-zinc-600 shadow-sm hover:text-rose-600"
        aria-label={`Hapus foto ${file.name}`}
      >
        <X size={13} />
      </button>

      <p className="truncate px-2 py-1.5 text-xs text-zinc-500">{file.name}</p>
    </div>
  );
}

function useObjectUrl(file: File) {
  const [url, setUrl] = useState("");

  useEffect(() => {
    const objectUrl = URL.createObjectURL(file);
    setUrl(objectUrl);

    return () => URL.revokeObjectURL(objectUrl);
  }, [file]);

  return url;
}
