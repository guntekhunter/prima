import {
  Building2,
  Mail,
  MapPin,
  Phone,
  UserRound,
  FileText,
  Wallet,
} from "lucide-react";

import type { ProjectCustomer } from "@/app/types/types";
import EditableText from "./EditableText";

type Props = {
  customer: ProjectCustomer;
  onUpdateNominal?: (nominal: number) => Promise<void>;
};

const formatMoney = (amount: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);

export default function ProjectOverview({ customer, onUpdateNominal }: Props) {
  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-4 sm:px-6">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
          <UserRound size={20} />
        </div>

        <div>
          <h2 className="font-semibold text-slate-900">Informasi Project</h2>
          <p className="text-xs text-slate-500">
            Data customer dan kebutuhan project
          </p>
        </div>
      </div>

      <div className="space-y-6 p-5 sm:p-6">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
            Customer
          </p>
          <h3 className="mt-1 text-lg font-bold text-slate-900">
            {customer.name}
          </h3>

          <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:gap-5">
            <a
              href={`tel:${customer.phone}`}
              className="flex items-center gap-2 text-sm text-slate-600 hover:text-violet-600"
            >
              <Phone size={15} />
              {customer.phone}
            </a>

            <a
              href={`mailto:${customer.email}`}
              className="flex items-center gap-2 text-sm text-slate-600 hover:text-violet-600"
            >
              <Mail size={15} />
              {customer.email}
            </a>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 border-t border-slate-100 pt-5 sm:grid-cols-2">
          <div>
            <div className="flex items-center gap-2 text-sm font-medium text-slate-500">
              <Building2 size={16} />
              Cabang
            </div>
            <p className="mt-2 text-sm font-semibold text-slate-800">
              {customer.branch}
            </p>
          </div>

          <div>
            <div className="flex items-center gap-2 text-sm font-medium text-slate-500">
              <Wallet size={16} />
              Nilai Project
            </div>
            <div className="mt-2 text-sm font-semibold text-slate-800">
              {onUpdateNominal ? (
                <EditableText
                  value={customer.nominal}
                  type="number"
                  formatDisplay={(val) => formatMoney(Number(val) || 0)}
                  onSave={async (val) => {
                    await onUpdateNominal(Number(val) || 0);
                  }}
                />
              ) : (
                formatMoney(customer.nominal)
              )}
            </div>
          </div>
        </div>

        <div className="border-t border-slate-100 pt-5">
          <div className="flex items-center gap-2 text-sm font-medium text-slate-500">
            <MapPin size={16} />
            Alamat Project
          </div>
          <p className="mt-2 text-sm leading-6 text-slate-700">
            {customer.address}
          </p>
        </div>

        <div className="border-t border-slate-100 pt-5">
          <div className="flex items-center gap-2 text-sm font-medium text-slate-500">
            <FileText size={16} />
            Project Brief
          </div>
          <p className="mt-2 whitespace-pre-line text-sm leading-7 text-slate-600">
            {customer.brief}
          </p>
        </div>
      </div>
    </section>
  );
}
