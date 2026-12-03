export default function StepProgress({
  steps,
  current,
  className = "",
}: {
  steps: readonly string[];
  current: number;
  className?: string;
}) {
  return (
    <div className={className}>
      <p className="mb-1.5 text-sm font-bold">
        Paso {current} de {steps.length} · <span className="text-ink-soft">{steps[current - 1]}</span>
      </p>
      <div aria-hidden="true" className="flex gap-1">
        {steps.map((label, index) => {
          const number = index + 1;
          return (
            <span
              key={label}
              className={`h-2 flex-1 rounded-full border-2 ${
                number < current
                  ? "border-ink bg-positive"
                  : number === current
                    ? "border-ink bg-cta"
                    : "border-dashed border-ink-soft bg-surface"
              }`}
            />
          );
        })}
      </div>
    </div>
  );
}
