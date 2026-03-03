"use client";

import { CompileResult } from "@/lib/api";

interface Props {
    result: CompileResult;
}

function downloadFile(content: string, filename: string, mime: string) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
}

function downloadPng(base64: string, filename: string) {
    const byteStr = atob(base64);
    const ab = new ArrayBuffer(byteStr.length);
    const ia = new Uint8Array(ab);
    for (let i = 0; i < byteStr.length; i++) ia[i] = byteStr.charCodeAt(i);
    const blob = new Blob([ab], { type: "image/png" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
}

export default function BarcodePreview({ result }: Props) {
    const fname = `barcode_${result.state_code}`;

    return (
        <div className="space-y-5">
            {/* Barcode SVG preview */}
            <div className="rounded-xl bg-white p-4 shadow-inner overflow-x-auto">
                <div
                    dangerouslySetInnerHTML={{ __html: result.svg }}
                    className="min-w-0"
                    style={{ lineHeight: 0 }}
                />
            </div>

            {/* Metadata */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                {[
                    { label: "State", value: result.state_name },
                    { label: "Width", value: `${result.barcode_width}px` },
                    { label: "Height", value: `${result.barcode_height}px` },
                    { label: "AAMVA bytes", value: `${result.raw_aamva.length}` },
                ].map(({ label, value }) => (
                    <div key={label} className="rounded-lg bg-slate-800/60 border border-slate-700/40 px-3 py-2">
                        <p className="text-xs text-slate-400">{label}</p>
                        <p className="text-sm font-semibold text-white">{value}</p>
                    </div>
                ))}
            </div>

            {/* Download buttons */}
            <div className="flex gap-3 flex-wrap">
                <button
                    id="download-svg-btn"
                    onClick={() => downloadFile(result.svg, `${fname}.svg`, "image/svg+xml")}
                    className="flex-1 min-w-[120px] py-2.5 px-4 rounded-lg bg-slate-700 hover:bg-slate-600
                     text-white text-sm font-medium transition flex items-center justify-center gap-2"
                >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                    </svg>
                    Download SVG
                </button>
                <button
                    id="download-png-btn"
                    onClick={() => downloadPng(result.png_base64, `${fname}.png`)}
                    className="flex-1 min-w-[120px] py-2.5 px-4 rounded-lg bg-indigo-700 hover:bg-indigo-600
                     text-white text-sm font-medium transition flex items-center justify-center gap-2"
                >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                    </svg>
                    Download PNG
                </button>
            </div>

            {/* Raw AAMVA string (collapsible) */}
            <details className="group rounded-lg border border-slate-700/50 overflow-hidden">
                <summary className="flex items-center gap-2 px-4 py-2.5 bg-slate-800/60 text-sm text-slate-300
                            cursor-pointer select-none hover:bg-slate-800 transition">
                    <svg className="w-3 h-3 transition-transform group-open:rotate-90" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                    </svg>
                    Raw AAMVA String ({result.raw_aamva.length} bytes)
                </summary>
                <pre className="p-4 bg-slate-950 text-xs text-green-400 font-mono overflow-x-auto whitespace-pre-wrap break-all">
                    {result.raw_aamva
                        .replace(/\x40/, "@")
                        .replace(/\n/g, "↵\n")
                        .replace(/\x1e/, "\\x1E")
                        .replace(/\r/, "\\r")}
                </pre>
            </details>
        </div>
    );
}
