"use client";

import { useState } from "react";
import {
  Check,
  ChevronDown,
  Search,
  UserPlus,
  ArrowLeft,
  MapPin,
  ExternalLink,
  UserRound,
  X,
} from "lucide-react";

export type LeadOption = {
  id: string;
  name: string;
  phone: string;
  address: string;
  nominal: number;
  branch: string;
  googleMapsUrl?: string;
};

export type NewCustomerInput = {
  name: string;
  address: string;
  googleMapsUrl: string;
};

type Props = {
  leads: LeadOption[];
  value: string;
  onChange: (id: string) => void;
  onCreateCustomer?: (customer: NewCustomerInput) => void;
};

export default function LeadSelector({
  leads,
  value,
  onChange,
  onCreateCustomer,
}: Props) {
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<"existing" | "new">("existing");

  const [newName, setNewName] = useState("");
  const [newAddress, setNewAddress] = useState("");
  const [newMapsUrl, setNewMapsUrl] = useState("");
  const [formError, setFormError] = useState("");

  // Keep a temporary customer available for the UI before database integration.
  const [temporaryCustomer, setTemporaryCustomer] = useState<LeadOption | null>(
    null,
  );

  const selected =
    leads.find((lead) => lead.id === value) ??
    (temporaryCustomer?.id === value ? temporaryCustomer : undefined);

  const filtered = leads.filter((lead) =>
    `${lead.name} ${lead.phone} ${lead.address}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  );

  const resetNewCustomer = () => {
    setNewName("");
    setNewAddress("");
    setNewMapsUrl("");
    setFormError("");
  };

  const handleCreateCustomer = () => {
    setFormError("");

    const name = newName.trim();
    const address = newAddress.trim();
    const googleMapsUrl = newMapsUrl.trim();

    if (!name || !address) {
      setFormError("Nama customer dan alamat wajib diisi.");
      return;
    }

    if (googleMapsUrl) {
      try {
        const parsedUrl = new URL(googleMapsUrl);

        if (parsedUrl.protocol !== "https:" && parsedUrl.protocol !== "http:") {
          setFormError("Link Google Maps tidak valid.");
          return;
        }
      } catch {
        setFormError("Masukkan URL Google Maps yang valid.");
        return;
      }
    }

    const customer: NewCustomerInput = {
      name,
      address,
      googleMapsUrl,
    };

    // Temporary UI record. This does not save to the database.
    const temporaryLead: LeadOption = {
      id: `new-${crypto.randomUUID()}`,
      name,
      phone: "",
      address,
      nominal: 0,
      branch: "Customer baru",
      googleMapsUrl,
    };

    setTemporaryCustomer(temporaryLead);
    onCreateCustomer?.(customer);
    onChange(temporaryLead.id);

    setMode("existing");
    setOpen(false);
    setSearch("");
    resetNewCustomer();
  };

  return (
    <div className="space-y-3">
      <label className="text-sm font-semibold text-zinc-700">
        Customer / Lead <span className="text-rose-500">*</span>
      </label>

      {/* Customer selection */}
      <div className={`relative ${open ? "z-50" : "z-0"}`}>
        <button
          type="button"
          onClick={() => setOpen((previous) => !previous)}
          className="flex min-h-14 w-full items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-white px-4 py-3 text-left outline-none transition hover:border-zinc-300 focus:border-violet-400"
        >
          <div className="min-w-0">
            {selected ? (
              <>
                <p className="truncate text-sm font-semibold text-zinc-900">
                  {selected.name}
                </p>
                <p className="mt-1 truncate text-xs text-zinc-500">
                  {selected.phone || "Nomor telepon belum tersedia"} ·{" "}
                  {selected.branch}
                </p>
              </>
            ) : (
              <span className="text-sm text-zinc-400">
                Pilih customer dari daftar leads
              </span>
            )}
          </div>

          <ChevronDown
            size={18}
            className={`shrink-0 text-zinc-400 transition-transform ${
              open ? "rotate-180" : ""
            }`}
          />
        </button>

        {open && (
          <div className="absolute left-0 top-full z-50 mt-2 w-full overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-xl">
            {/* Dropdown tabs */}
            <div className="grid grid-cols-2 gap-1 border-b border-zinc-100 p-2">
              <button
                type="button"
                onClick={() => setMode("existing")}
                className={`flex items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-xs font-semibold transition ${
                  mode === "existing"
                    ? "bg-violet-50 text-violet-700"
                    : "text-zinc-500 hover:bg-zinc-50"
                }`}
              >
                <UserRound size={15} />
                Customer terdaftar
              </button>

              <button
                type="button"
                onClick={() => setMode("new")}
                className={`flex items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-xs font-semibold transition ${
                  mode === "new"
                    ? "bg-violet-50 text-violet-700"
                    : "text-zinc-500 hover:bg-zinc-50"
                }`}
              >
                <UserPlus size={15} />
                Customer baru
              </button>
            </div>

            {mode === "existing" ? (
              <>
                <div className="border-b border-zinc-100 p-3">
                  <div className="flex items-center gap-2 rounded-lg border border-zinc-200 px-3 focus-within:border-violet-400">
                    <Search size={16} className="shrink-0 text-zinc-400" />
                    <input
                      autoFocus
                      value={search}
                      onChange={(event) => setSearch(event.target.value)}
                      placeholder="Cari nama customer..."
                      className="h-10 w-full bg-transparent text-sm outline-none"
                    />
                    {search && (
                      <button
                        type="button"
                        onClick={() => setSearch("")}
                        aria-label="Hapus pencarian"
                      >
                        <X size={15} className="text-zinc-400" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="max-h-56 overflow-y-auto p-1">
                  {filtered.map((lead) => (
                    <button
                      key={lead.id}
                      type="button"
                      onClick={() => {
                        onChange(lead.id);
                        setOpen(false);
                        setSearch("");
                      }}
                      className="flex w-full items-start justify-between gap-3 rounded-lg px-3 py-3 text-left hover:bg-zinc-50"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-zinc-800">
                          {lead.name}
                        </p>
                        <p className="mt-1 text-xs text-zinc-500">
                          {lead.phone || "Nomor telepon belum tersedia"} ·{" "}
                          {lead.branch}
                        </p>
                        <p className="mt-1 truncate text-xs text-zinc-400">
                          {lead.address}
                        </p>
                      </div>

                      {value === lead.id && (
                        <Check
                          size={17}
                          className="mt-1 shrink-0 text-violet-600"
                        />
                      )}
                    </button>
                  ))}

                  {filtered.length === 0 && (
                    <div className="px-4 py-6 text-center">
                      <p className="text-sm text-zinc-500">
                        Customer tidak ditemukan.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setNewName(search);
                          setMode("new");
                        }}
                        className="mt-2 text-xs font-semibold text-violet-600 hover:text-violet-700"
                      >
                        + Tambah sebagai customer baru
                      </button>
                    </div>
                  )}

                  {temporaryCustomer &&
                    !filtered.some(
                      (lead) => lead.id === temporaryCustomer.id,
                    ) &&
                    temporaryCustomer.name
                      .toLowerCase()
                      .includes(search.toLowerCase()) && (
                      <button
                        type="button"
                        onClick={() => {
                          onChange(temporaryCustomer.id);
                          setOpen(false);
                        }}
                        className="flex w-full items-start justify-between rounded-lg bg-violet-50/50 px-3 py-3 text-left"
                      >
                        <div>
                          <p className="text-sm font-semibold text-zinc-800">
                            {temporaryCustomer.name}
                          </p>
                          <p className="mt-1 text-xs text-amber-700">
                            Belum disimpan ke database
                          </p>
                        </div>
                        {value === temporaryCustomer.id && (
                          <Check size={17} className="text-violet-600" />
                        )}
                      </button>
                    )}
                </div>

                <div className="border-t border-zinc-100 p-3">
                  <button
                    type="button"
                    onClick={() => setMode("new")}
                    className="flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-violet-300 px-3 py-3 text-sm font-semibold text-violet-700 transition hover:bg-violet-50"
                  >
                    <UserPlus size={16} />
                    Tambah customer baru
                  </button>
                </div>
              </>
            ) : (
              <div className="space-y-4 p-4">
                <div>
                  <h3 className="text-sm font-bold text-zinc-900">
                    Data customer baru
                  </h3>
                  <p className="mt-1 text-xs leading-5 text-zinc-500">
                    Isi informasi dasar customer yang belum terdaftar.
                  </p>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="new-customer-name"
                    className="text-xs font-semibold text-zinc-700"
                  >
                    Nama customer <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="new-customer-name"
                    autoFocus
                    required
                    value={newName}
                    onChange={(event) => setNewName(event.target.value)}
                    placeholder="Masukkan nama customer"
                    className="h-11 w-full rounded-xl border border-zinc-200 px-3 text-sm outline-none focus:border-violet-400"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="new-customer-address"
                    className="text-xs font-semibold text-zinc-700"
                  >
                    Alamat customer <span className="text-rose-500">*</span>
                  </label>
                  <textarea
                    id="new-customer-address"
                    required
                    rows={3}
                    value={newAddress}
                    onChange={(event) => setNewAddress(event.target.value)}
                    placeholder="Nama jalan, nomor rumah, kecamatan, kota..."
                    className="w-full resize-y rounded-xl border border-zinc-200 px-3 py-3 text-sm outline-none focus:border-violet-400"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="new-customer-maps"
                    className="flex items-center gap-1.5 text-xs font-semibold text-zinc-700"
                  >
                    <MapPin size={14} className="text-rose-500" />
                    Link Google Maps
                    <span className="font-normal text-zinc-400">
                      (opsional)
                    </span>
                  </label>
                  <input
                    id="new-customer-maps"
                    type="url"
                    value={newMapsUrl}
                    onChange={(event) => setNewMapsUrl(event.target.value)}
                    placeholder="https://maps.google.com/..."
                    className="h-11 w-full rounded-xl border border-zinc-200 px-3 text-sm outline-none focus:border-violet-400"
                  />
                  <p className="text-xs leading-5 text-zinc-400">
                    Buka Google Maps, pilih lokasi customer, lalu salin link
                    untuk ditempelkan di sini.
                  </p>

                  {newMapsUrl.trim() &&
                    /^https?:\/\/.+/i.test(newMapsUrl.trim()) && (
                      <a
                        href={newMapsUrl.trim()}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-violet-600 hover:text-violet-700"
                      >
                        <ExternalLink size={13} />
                        Periksa lokasi di Google Maps
                      </a>
                    )}
                </div>

                {formError && (
                  <p
                    role="alert"
                    className="rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-600"
                  >
                    {formError}
                  </p>
                )}

                <div className="flex gap-2 border-t border-zinc-100 pt-3">
                  <button
                    type="button"
                    onClick={() => {
                      setMode("existing");
                      resetNewCustomer();
                    }}
                    className="flex-1 rounded-xl border border-zinc-200 px-3 py-2.5 text-sm font-semibold text-zinc-600 hover:bg-zinc-50"
                  >
                    Batal
                  </button>

                  <button
                    type="button"
                    onClick={handleCreateCustomer}
                    className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-violet-600 px-3 py-2.5 text-sm font-semibold text-white hover:bg-violet-700"
                  >
                    <Check size={16} />
                    Gunakan customer
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Selected customer details */}
      {selected && (
        <div className="grid gap-3 rounded-xl border border-zinc-100 bg-zinc-50 p-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <div className="flex items-center gap-2">
              <UserRound size={16} className="text-violet-600" />
              <p className="text-sm font-bold text-zinc-900">{selected.name}</p>
            </div>
            {temporaryCustomer?.id === selected.id && (
              <p className="mt-1 text-xs text-amber-700">
                Customer sementara — belum tersimpan ke database.
              </p>
            )}
          </div>

          <div>
            <p className="text-xs text-zinc-500">Nomor telepon</p>
            <p className="mt-1 text-sm font-medium text-zinc-800">
              {selected.phone || "Belum tersedia"}
            </p>
          </div>

          <div>
            <p className="text-xs text-zinc-500">Cabang</p>
            <p className="mt-1 text-sm font-medium text-zinc-800">
              {selected.branch}
            </p>
          </div>

          <div className="sm:col-span-2">
            <p className="text-xs text-zinc-500">Alamat customer</p>
            <p className="mt-1 text-sm font-medium leading-5 text-zinc-800">
              {selected.address}
            </p>
          </div>

          {selected.googleMapsUrl && (
            <div className="sm:col-span-2">
              <a
                href={selected.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm font-semibold text-violet-600 hover:text-violet-700"
              >
                <MapPin size={16} />
                Lihat lokasi di Google Maps
                <ExternalLink size={14} />
              </a>
            </div>
          )}

          <div className="sm:col-span-2">
            <p className="text-xs text-zinc-500">Nilai project / lead</p>
            <p className="mt-1 text-sm font-bold text-zinc-900">
              {new Intl.NumberFormat("id-ID", {
                style: "currency",
                currency: "IDR",
                maximumFractionDigits: 0,
              }).format(selected.nominal)}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
