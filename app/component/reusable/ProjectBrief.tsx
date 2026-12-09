type Props = {
  value: string;
  onChange: (value: string) => void;
};

export default function ProjectBrief({ value, onChange }: Props) {
  return (
    <div className="space-y-2">
      <label className="text-sm font-semibold text-zinc-700">
        Project Brief <span className="text-rose-500">*</span>
      </label>

      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={5}
        placeholder="Contoh: Customer menginginkan interior minimalis modern, dominasi warna putih dan kayu, penyimpanan maksimal, serta pencahayaan tersembunyi..."
        className="w-full resize-y rounded-xl border border-zinc-200 bg-white p-4 text-sm leading-6 text-zinc-800 outline-none placeholder:text-zinc-400 focus:border-violet-400 focus:ring-2 focus:ring-violet-50"
      />

      <div className="flex justify-between gap-3 text-xs text-zinc-400">
        <span>Jelaskan kebutuhan dan preferensi customer.</span>
        <span>{value.length} karakter</span>
      </div>
    </div>
  );
}
