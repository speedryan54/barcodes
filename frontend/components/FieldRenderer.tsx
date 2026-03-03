"use client";

import { FieldDef } from "@/lib/api";

interface Props {
    field: FieldDef;
    value: string;
    onChange: (id: string, value: string) => void;
    error?: string;
}

// ── Helpers ────────────────────────────────────────────────

function getOptions(field: FieldDef): { label: string; value: string }[] {
    return (field.options || []).map((opt) =>
        typeof opt === "string" ? { label: opt, value: opt } : { label: opt.label ?? opt.value, value: opt.value }
    );
}

// Convert "NNN IN" stored value to feet/inches for display
function inchesToFeetIn(val: string): { feet: number; inches: number } {
    const n = parseInt(val.replace(/\D/g, "") || "0", 10);
    return { feet: Math.floor(n / 12), inches: n % 12 };
}

// ── Sub-field renderers ─────────────────────────────────────

function TextField({ field, value, onChange }: Props) {
    return (
        <input
            id={`field-${field.id}`}
            type="text"
            value={value}
            maxLength={field.max_length}
            readOnly={field.locked}
            placeholder={field.sample || field.default || ""}
            onChange={(e) => onChange(field.id, e.target.value.toUpperCase())}
            className={`w-full px-3 py-2 text-sm rounded-lg border bg-slate-900 text-white
                  placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500
                  transition ${field.locked ? "opacity-50 cursor-not-allowed border-slate-700" : "border-slate-600 hover:border-slate-500"}`}
        />
    );
}

function DateField({ field, value, onChange }: Props) {
    // Convert stored MMDDYYYY to HTML date input value YYYY-MM-DD
    const toHtmlDate = (v: string) => {
        if (v.length === 8) {
            const mm = v.slice(0, 2), dd = v.slice(2, 4), yyyy = v.slice(4);
            return `${yyyy}-${mm}-${dd}`;
        }
        return "";
    };
    const fromHtmlDate = (v: string) => {
        if (v.length === 10) {
            const [yyyy, mm, dd] = v.split("-");
            return `${mm}${dd}${yyyy}`;
        }
        return "";
    };

    return (
        <input
            id={`field-${field.id}`}
            type="date"
            value={toHtmlDate(value)}
            onChange={(e) => onChange(field.id, fromHtmlDate(e.target.value))}
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-600 bg-slate-900 text-white
                 focus:outline-none focus:ring-2 focus:ring-indigo-500 hover:border-slate-500 transition
                 [color-scheme:dark]"
        />
    );
}

function SelectField({ field, value, onChange }: Props) {
    const options = getOptions(field);
    return (
        <select
            id={`field-${field.id}`}
            value={value}
            onChange={(e) => onChange(field.id, e.target.value)}
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-600 bg-slate-900 text-white
                 focus:outline-none focus:ring-2 focus:ring-indigo-500 hover:border-slate-500 transition"
        >
            <option value="">— select —</option>
            {options.map((o) => (
                <option key={o.value} value={o.value}>
                    {o.label}
                </option>
            ))}
        </select>
    );
}

function HeightField({ field, value, onChange }: Props) {
    const { feet, inches } = inchesToFeetIn(value);
    const totalInches = (f: number, i: number) => f * 12 + i;
    const toStored = (in_: number) => `${String(in_).padStart(3, "0")} IN`;

    return (
        <div className="flex gap-2 items-center" id={`field-${field.id}`}>
            <input
                type="number"
                min={3} max={8}
                value={feet || ""}
                placeholder="ft"
                onChange={(e) => onChange(field.id, toStored(totalInches(Number(e.target.value) || 0, inches)))}
                className="w-20 px-3 py-2 text-sm rounded-lg border border-slate-600 bg-slate-900 text-white
                   focus:outline-none focus:ring-2 focus:ring-indigo-500 hover:border-slate-500 transition"
            />
            <span className="text-slate-400 text-sm">ft</span>
            <input
                type="number"
                min={0} max={11}
                value={inches || ""}
                placeholder="in"
                onChange={(e) => onChange(field.id, toStored(totalInches(feet, Number(e.target.value) || 0)))}
                className="w-20 px-3 py-2 text-sm rounded-lg border border-slate-600 bg-slate-900 text-white
                   focus:outline-none focus:ring-2 focus:ring-indigo-500 hover:border-slate-500 transition"
            />
            <span className="text-slate-400 text-sm">in</span>
            <span className="text-xs text-slate-500">{value || "000 IN"}</span>
        </div>
    );
}

// ── Main FieldRenderer ─────────────────────────────────────

export default function FieldRenderer(props: Props) {
    const { field, error } = props;

    return (
        <div className="space-y-1">
            <label
                htmlFor={`field-${field.id}`}
                className="flex items-center gap-2 text-sm font-medium text-slate-300"
            >
                <span className="font-mono text-xs text-indigo-400 bg-indigo-900/30 px-1.5 py-0.5 rounded">
                    {field.id}
                </span>
                {field.name}
                {field.required && <span className="text-red-400 text-xs">*</span>}
                {field.locked && (
                    <span className="text-xs text-slate-500 italic">auto</span>
                )}
            </label>

            {field.type === "date" && <DateField {...props} />}
            {field.type === "select" && <SelectField {...props} />}
            {field.type === "height" && <HeightField {...props} />}
            {(field.type === "text" || field.type === "locked" || !field.type) && <TextField {...props} />}

            {error && <p className="text-xs text-red-400">{error}</p>}
        </div>
    );
}
