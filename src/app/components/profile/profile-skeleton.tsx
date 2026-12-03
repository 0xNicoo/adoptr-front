// Esqueleto de carga de una página de perfil (propio o ajeno): tarjeta a la izquierda y grilla a la derecha.

export default function ProfileSkeleton({ label }: { label: string }) {
  return (
    <div
      className="mx-auto grid max-w-7xl gap-8 px-5 pt-5 pb-16 md:gap-10 md:px-6 md:pt-12 lg:grid-cols-[380px_1fr] lg:items-start"
      aria-busy="true"
    >
      <p className="sr-only" role="status">
        {label}
      </p>
      <div className="overflow-hidden rounded-card border-3 border-dashed border-ink-soft bg-surface">
        <div className="halftone hidden h-28 bg-disabled md:block" />
        <div className="flex flex-col gap-3.5 p-4 md:items-center md:gap-4 md:p-6">
          <div className="flex items-center gap-3.5 md:flex-col md:gap-4">
            <div className="size-21 shrink-0 rounded-full bg-disabled md:size-36" />
            <div className="flex flex-1 flex-col gap-2 md:w-full md:items-center">
              <div className="h-8 w-40 rounded-full bg-disabled md:w-3/4" />
              <div className="h-4 w-28 rounded-full bg-disabled md:w-1/2" />
            </div>
          </div>
          <div className="h-28 w-full rounded-field bg-disabled" />
        </div>
      </div>
      <div className="flex flex-col gap-4 md:gap-7">
        <div className="h-12 w-2/3 max-w-md rounded-card bg-disabled" />
        <div className="h-11 w-64 rounded-full bg-disabled" />
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(340px,100%),1fr))] gap-6">
          {Array.from({ length: 4 }, (_, i) => (
            <li key={i} className="overflow-hidden rounded-card border-3 border-dashed border-ink-soft bg-surface">
              <div className="halftone aspect-[4/3] bg-disabled" />
              <div className="flex flex-col gap-3 p-5">
                <div className="h-7 w-1/2 rounded-full bg-disabled" />
                <div className="h-4 w-5/6 rounded-full bg-disabled" />
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
