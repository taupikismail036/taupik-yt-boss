import type { ReactNode } from 'react';

export function PanelHeader({ icon, title, subtitle }: { icon?: ReactNode; title: string; subtitle?: string }) {
  return (
    <div className="px-4 py-3 border-b border-purple-500/20 bg-slate-900/60">
      <div className="flex items-center gap-3">
        {icon && <div className="p-2 rounded-lg bg-gradient-to-br from-purple-500/30 to-pink-500/30">{icon}</div>}
        <div>
          <h3 className="text-sm font-semibold text-white">{title}</h3>
          {subtitle && <p className="text-xs text-purple-300/60">{subtitle}</p>}
        </div>
      </div>
    </div>
  );
}

export function Section({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <div className="px-4 py-3 border-b border-purple-500/10">
      {title && <h4 className="text-xs font-semibold text-purple-200/80 uppercase tracking-wider mb-2">{title}</h4>}
      {children}
    </div>
  );
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="flex flex-col gap-1.5 mb-3">
      <span className="text-xs text-slate-300">{label}</span>
      {children}
    </label>
  );
}

export function NumberField({ value, onChange, min = 0, max = 100, step = 1, label }: { value: number; onChange: (v: number) => void; min?: number; max?: number; step?: number; label?: string }) {
  return (
    <div className="flex items-center gap-2">
      {label && <span className="text-xs text-slate-400 min-w-[60px]">{label}</span>}
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="flex-1"
      />
      <span className="text-xs text-purple-300 min-w-[40px] text-right tabular-nums">
        {Number.isInteger(step) ? Math.round(value) : value.toFixed(2)}
      </span>
    </div>
  );
}

export function TextInput({ value, onChange, placeholder, type = 'text' }: { value: string; onChange: (v: string) => void; placeholder?: string; type?: string }) {
  return (
    <input
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="w-full px-3 py-2 bg-slate-800/60 border border-purple-500/30 rounded-lg text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-purple-400"
    />
  );
}

export function Select<T extends string>({ value, onChange, options }: { value: T; onChange: (v: T) => void; options: { value: T; label: string }[] }) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value as T)}
      className="w-full px-3 py-2 bg-slate-800/60 border border-purple-500/30 rounded-lg text-sm text-white focus:outline-none focus:border-purple-400"
    >
      {options.map((o) => (
        <option key={o.value} value={o.value} className="bg-slate-800">
          {o.label}
        </option>
      ))}
    </select>
  );
}

export function ColorInput({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div className="flex items-center gap-2">
      <input
        type="color"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-9 w-9 rounded border border-purple-500/30 cursor-pointer bg-transparent"
      />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="flex-1 px-2 py-2 bg-slate-800/60 border border-purple-500/30 rounded text-xs text-white font-mono"
      />
    </div>
  );
}

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <label className="flex items-center justify-between gap-2 py-1.5 cursor-pointer">
      <span className="text-xs text-slate-300">{label}</span>
      <button
        type="button"
        onClick={() => onChange(!checked)}
        className={`relative w-9 h-5 rounded-full transition-colors ${checked ? 'bg-gradient-to-r from-purple-500 to-pink-500' : 'bg-slate-700'}`}
      >
        <span className={`absolute top-0.5 ${checked ? 'left-[18px]' : 'left-0.5'} w-4 h-4 bg-white rounded-full shadow transition-all`} />
      </button>
    </label>
  );
}

export function Button({ children, onClick, variant = 'primary', className = '' }: { children: ReactNode; onClick?: () => void; variant?: 'primary' | 'secondary' | 'danger'; className?: string }) {
  const base = 'px-3 py-2 rounded-lg text-sm font-medium transition-all cursor-pointer';
  const styles = {
    primary: 'bg-gradient-to-r from-purple-500 to-pink-500 text-white hover:opacity-90',
    secondary: 'bg-purple-500/15 text-purple-200 border border-purple-500/30 hover:bg-purple-500/25',
    danger: 'bg-red-500/20 text-red-300 border border-red-500/30 hover:bg-red-500/30',
  };
  return (
    <button onClick={onClick} className={`${base} ${styles[variant]} ${className}`}>
      {children}
    </button>
  );
}
