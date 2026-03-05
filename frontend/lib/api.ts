// API client for the FastAPI backend

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

export interface StateInfo {
  code: string;
  name: string;
  iin: string;
}

export interface FieldOption {
  label?: string;
  value: string;
}

export interface FieldDef {
  id: string;
  name: string;
  type: "text" | "date" | "select" | "height" | "locked";
  required?: boolean;
  locked?: boolean;
  default?: string;
  sample?: string;
  options?: (string | FieldOption)[];
  max_length?: number;
  format?: string;
}

export interface StateConfig {
  state_code: string;
  state_name: string;
  iin: string;
  aamva_version: number;
  jurisdiction_version: number;
  jurisdiction_subfile: string;
  pdf417: { columns: number; security_level: number; scale: number; ratio: number };
  dl_fields: FieldDef[];
  jurisdiction_fields: FieldDef[];
  // user_fields is used by custom state forms (OH, PA, TX, WI)
  user_fields?: Array<{
    id: string;
    name?: string;
    label?: string;
    type: string;
    required?: boolean;
    placeholder?: string;
    hint?: string;
    default?: string;
    max_length?: number;
    options?: Array<{ label: string; value: string }>;
  }>;
}

export interface CompileResult {
  state_code: string;
  state_name: string;
  raw_aamva: string;
  svg: string;
  png_base64: string;
  barcode_width: number;
  barcode_height: number;
}

export async function fetchStates(): Promise<StateInfo[]> {
  const res = await fetch(`${API_BASE}/api/states`);
  if (!res.ok) throw new Error("Failed to fetch states");
  const data = await res.json();
  return data.states;
}

export async function fetchStateSchema(code: string): Promise<StateConfig> {
  const res = await fetch(`${API_BASE}/api/states/${code}`);
  if (!res.ok) throw new Error(`Failed to fetch schema for ${code}`);
  return res.json();
}

export async function fetchStateSample(code: string): Promise<Record<string, string>> {
  const res = await fetch(`${API_BASE}/api/states/${code}/sample`);
  if (!res.ok) throw new Error(`Failed to fetch sample for ${code}`);
  const data = await res.json();
  return data.sample_data;
}

export async function compileBarcode(
  state: string,
  fields: Record<string, string>
): Promise<CompileResult> {
  const res = await fetch(`${API_BASE}/api/compile`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ state, fields }),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(
      err.detail?.errors ? err.detail.errors.join("\n") : JSON.stringify(err.detail)
    );
  }
  return res.json();
}

export function downloadUrl(type: "svg" | "png"): string {
  return `${API_BASE}/api/compile/download/${type}`;
}
