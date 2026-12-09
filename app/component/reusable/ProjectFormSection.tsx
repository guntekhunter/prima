import type { ReactNode } from "react";

type Props = {
  title: string;
  description: string;
  icon: ReactNode;
  children: ReactNode;
  step?: number;
};

export default function ProjectFormSection({
  title,
  description,
  icon,
  children,
  step,
}: Props) {
  return (
    <section className="overflow-visible rounded-2xl border border-zinc-200 bg-white shadow-sm">
      <div className="flex items-start gap-3 border-b border-zinc-100 px-5 py-5 sm:px-6">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
          {icon}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            {step !== undefined && (
              <span className="text-xs font-bold text-violet-600">
                STEP {step}
              </span>
            )}
            <h2 className="text-base font-bold text-zinc-900">{title}</h2>
          </div>

          <p className="mt-1 text-sm leading-5 text-zinc-500">{description}</p>
        </div>
      </div>

      <div className="space-y-5 p-5 sm:p-6">{children}</div>
    </section>
  );
}
