import { useId, type ReactNode } from "react";

/** A titled white card that groups some of a step's fields. */
export function FormCard({
  title, description, isOptional, children,
}: { title: string; description?: ReactNode; isOptional?: boolean; children: ReactNode }) {
  const id = useId();
  return (
    <section aria-labelledby={id} className="flex flex-col gap-5 rounded-2xl bg-white p-5 shadow-[0_0_0_1px_var(--border)] sm:p-6">
      <div className="flex flex-col gap-1">
        <h3 id={id} className="font-semibold">
          {title}
          {isOptional && <span className="ml-1.5 text-sm font-normal text-muted-foreground">(Optional)</span>}
        </h3>
        {description && <p className="text-sm text-muted-foreground">{description}</p>}
      </div>
      {children}
    </section>
  );
}
