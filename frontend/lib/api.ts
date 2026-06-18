import { supabase } from "./supabaseClient";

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

async function getAuthHeaders(): Promise<HeadersInit> {
  const { data: { session } } = await supabase.auth.getSession();
  if (session?.access_token) {
    return {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${session.access_token}`
    };
  }
  return {
    "Content-Type": "application/json"
  };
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
  const headers = await getAuthHeaders();
  if (!("Authorization" in headers)) {
    // Save current form fields to sessionStorage
    sessionStorage.setItem("pending_compile_data", JSON.stringify({ state, fields }));
    // Redirect to login page, passing the destination url as query param
    window.location.href = `/auth?redirect=/states/${state.toUpperCase()}`;
    throw new Error("Authentication required. Redirecting to sign in...");
  }

  const res = await fetch(`${API_BASE}/api/compile`, {
    method: "POST",
    headers,
    body: JSON.stringify({ state, fields }),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(
      err.detail?.errors ? err.detail.errors.join("\n") : (err.detail || "Failed to compile")
    );
  }
  return res.json();
}

export function downloadUrl(type: "svg" | "png"): string {
  return `${API_BASE}/api/compile/download/${type}`;
}

export async function saveDraft(stateCode: string, fields: Record<string, string>): Promise<void> {
  const headers = await getAuthHeaders();
  const res = await fetch(`${API_BASE}/api/drafts`, {
    method: "POST",
    headers,
    body: JSON.stringify({ state_code: stateCode, fields }),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.detail || "Failed to save draft");
  }
}

export async function fetchDraft(stateCode: string): Promise<Record<string, string> | null> {
  const headers = await getAuthHeaders();
  if (!("Authorization" in headers)) return null;

  const res = await fetch(`${API_BASE}/api/drafts/${stateCode.toUpperCase()}`, {
    headers,
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error("Failed to fetch draft");
  const data = await res.json();
  return data.fields;
}

export interface UserHistoryItem {
  id: number;
  state_code: string;
  created_at: string;
  name?: string;
}

export async function fetchUserHistory(): Promise<UserHistoryItem[]> {
  const headers = await getAuthHeaders();
  if (!("Authorization" in headers)) return [];

  const res = await fetch(`${API_BASE}/api/history`, {
    headers,
  });
  if (!res.ok) throw new Error("Failed to fetch history");
  const data = await res.json();
  return data.history;
}

export async function downloadHistoryItem(id: number, type: "svg" | "png"): Promise<{ content: any, filename: string, mime: string }> {
  const headers = await getAuthHeaders();
  const res = await fetch(`${API_BASE}/api/history/${id}/download/${type}`, {
    headers,
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.detail || `Failed to download ${type}`);
  }

  const disposition = res.headers.get("Content-Disposition");
  let filename = `barcode_history_${id}.${type}`;
  if (disposition && disposition.includes("filename=")) {
    filename = disposition.split("filename=")[1].replace(/"/g, "");
  }

  if (type === "svg") {
    const content = await res.text();
    return { content, filename, mime: "image/svg+xml" };
  } else {
    const content = await res.blob();
    return { content, filename, mime: "image/png" };
  }
}

export interface BalanceTransaction {
  id: number;
  amount: number;
  type: string;
  description: string;
  created_at: string;
}

export async function fetchTransactions(): Promise<BalanceTransaction[]> {
  const headers = await getAuthHeaders();
  if (!("Authorization" in headers)) return [];

  const res = await fetch(`${API_BASE}/api/auth/transactions`, {
    headers,
  });
  if (!res.ok) throw new Error("Failed to fetch transactions");
  const data = await res.json();
  return data.transactions;
}

export async function topupBalance(): Promise<void> {
  const headers = await getAuthHeaders();
  if (!("Authorization" in headers)) throw new Error("Not logged in");

  const res = await fetch(`${API_BASE}/api/auth/topup`, {
    method: "POST",
    headers,
  });
  if (!res.ok) throw new Error("Failed to perform top-up");
}
