export interface RangeControlProps {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  valueText: string;
  onChange: (next: number) => void;
}

export function RangeControl({
  id,
  label,
  value,
  min,
  max,
  step = 1,
  valueText,
  onChange,
}: RangeControlProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={id} className="font-semibold text-text-primary">
          {label}
        </label>
        <output htmlFor={id} className="font-mono text-[13px] text-text-tag tabular-nums">
          {valueText}
        </output>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-valuetext={valueText}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full cursor-pointer accent-brand-cobalt"
      />
    </div>
  );
}
