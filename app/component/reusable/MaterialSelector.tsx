import { Check, Package, Plus, X } from "lucide-react";

export type MaterialOption = {
  id: string;
  name: string;
  category: string;
};

export type SelectedMaterial = {
  materialId: string;
  notes: string;
};

type Props = {
  materials: MaterialOption[];
  selected: SelectedMaterial[];
  onChange: (selected: SelectedMaterial[]) => void;
};

export default function MaterialSelector({
  materials,
  selected,
  onChange,
}: Props) {
  const addMaterial = (materialId: string) => {
    if (selected.some((item) => item.materialId === materialId)) return;

    onChange([...selected, { materialId, notes: "" }]);
  };

  const removeMaterial = (materialId: string) => {
    onChange(selected.filter((item) => item.materialId !== materialId));
  };

  const updateNotes = (materialId: string, notes: string) => {
    onChange(
      selected.map((item) =>
        item.materialId === materialId ? { ...item, notes } : item,
      ),
    );
  };

  const available = materials.filter(
    (material) => !selected.some((item) => item.materialId === material.id),
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-zinc-800">
            Material yang dibutuhkan
          </h3>
          <p className="mt-1 text-xs text-zinc-500">
            Pilih semua material yang sesuai dengan project.
          </p>
        </div>

        <span className="shrink-0 rounded-full bg-violet-50 px-3 py-1 text-xs font-semibold text-violet-700">
          {selected.length} dipilih
        </span>
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        {available.map((material) => (
          <button
            key={material.id}
            type="button"
            onClick={() => addMaterial(material.id)}
            className="flex items-center gap-3 rounded-xl border border-zinc-200 p-3 text-left transition hover:border-violet-300 hover:bg-violet-50/40"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-zinc-100 text-zinc-500">
              <Package size={17} />
            </span>

            <span className="min-w-0 flex-1">
              <span className="block text-sm font-semibold text-zinc-800">
                {material.name}
              </span>
              <span className="mt-1 block text-xs text-zinc-500">
                {material.category}
              </span>
            </span>

            <Plus size={16} className="text-zinc-400" />
          </button>
        ))}
      </div>

      {available.length === 0 && materials.length > 0 && (
        <p className="rounded-xl bg-zinc-50 p-3 text-sm text-zinc-500">
          Semua material tersedia sudah dipilih.
        </p>
      )}

      {selected.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-zinc-700">
            Material terpilih
          </h3>

          {selected.map((item) => {
            const material = materials.find(
              (entry) => entry.id === item.materialId,
            );

            return (
              <div
                key={item.materialId}
                className="rounded-xl border border-violet-100 bg-violet-50/30 p-3"
              >
                <div className="flex items-center gap-2">
                  <Check size={17} className="shrink-0 text-violet-600" />
                  <p className="flex-1 text-sm font-semibold text-zinc-800">
                    {material?.name ?? "Material"}
                  </p>
                  <button
                    type="button"
                    onClick={() => removeMaterial(item.materialId)}
                    className="rounded-lg p-1.5 text-zinc-400 hover:bg-white hover:text-rose-600"
                    aria-label="Hapus material"
                  >
                    <X size={16} />
                  </button>
                </div>

                <input
                  value={item.notes}
                  onChange={(e) => updateNotes(item.materialId, e.target.value)}
                  placeholder="Catatan: warna, ukuran, finishing..."
                  className="mt-3 h-10 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm outline-none focus:border-violet-400"
                />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
