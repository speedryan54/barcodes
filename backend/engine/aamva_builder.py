"""
AAMVA String Builder

Constructs the raw AAMVA barcode string from computed field data and state config.
Fully config-driven — supports both new-style (_field_order_dl) and legacy (dl_fields) configs.

AAMVA Header Structure (version >= 3):
    @\\n\\x1e\\r     — 4-byte start sentinel
    ANSI           — file type (5 bytes incl. trailing space)
    IIIIII         — Issuer Identification Number (6 digits)
    VV             — AAMVA version (2 digits, zero-padded)
    JJ             — Jurisdiction version (2 digits, zero-padded)
    NN             — Number of subfiles (2 digits)
    [TT OOOO LLLL] — subfile index: designator(2) + offset(4) + length(4) per subfile
"""

from typing import Any


def build_aamva_string(field_data: dict[str, str], config: dict[str, Any]) -> str:
    """
    Build the raw AAMVA string from computed field data + state config.

    Args:
        field_data: complete dict of all AAMVA element IDs -> values
                    (already computed/normalized by compute.py)
        config: state config dict loaded from JSON

    Returns:
        The complete raw AAMVA string ready for PDF417 encoding.
    """
    iin = str(config["iin"]).zfill(6)
    aamva_ver = str(config["aamva_version"]).zfill(2)
    jur_ver = str(config["jurisdiction_version"]).zfill(2)
    jur_subfile = config.get("jurisdiction_subfile", "")

    # ── Build subfile bodies ─────────────────────────────────────────────────
    subfiles: list[tuple[str, str]] = []

    dl_body = _build_dl_body(config, field_data)
    subfiles.append(("DL", dl_body))

    if jur_subfile:
        jur_body = _build_jur_body(jur_subfile, config, field_data)
        subfiles.append((jur_subfile, jur_body))

    num_entries = str(len(subfiles)).zfill(2)

    # ── Calculate header size ────────────────────────────────────────────────
    # Fixed: sentinel(4) + "ANSI "(5) + IIN(6) + version(2) + jur_ver(2) + entries(2) = 21
    # Per subfile: designator(2) + offset(4) + length(4) = 10
    header_fixed_size = 21 + len(subfiles) * 10

    cursor = header_fixed_size
    subfile_meta: list[tuple[str, int, int]] = []
    for designator, body in subfiles:
        byte_len = len(body.encode("ascii", errors="replace"))
        subfile_meta.append((designator, cursor, byte_len))
        cursor += byte_len

    # ── Assemble header ──────────────────────────────────────────────────────
    header = f"\x40\x0a\x1e\x0dANSI {iin}{aamva_ver}{jur_ver}{num_entries}"
    for designator, offset, length in subfile_meta:
        header += f"{designator}{str(offset).zfill(4)}{str(length).zfill(4)}"

    body_all = "".join(body for _, body in subfiles)
    return header + body_all


def _build_dl_body(config: dict[str, Any], field_data: dict[str, str]) -> str:
    """Build the DL subfile body. Uses _field_order_dl if present, else dl_fields."""
    if "_field_order_dl" in config:
        lines = ["DL"]
        for fid in config["_field_order_dl"]:
            val = field_data.get(fid, "").strip()
            if val:
                lines.append(f"{fid}{val}")
        return "\n".join(lines) + "\n"

    # Legacy dl_fields list
    lines = ["DL"]
    for field_def in config.get("dl_fields", []):
        fid = field_def["id"]
        val = field_data.get(fid, "").strip()
        if not val:
            val = field_def.get("default", "")
        if val or field_def.get("required", False):
            lines.append(f"{fid}{val}")
    return "\n".join(lines) + "\n"


def _build_jur_body(
    designator: str, config: dict[str, Any], field_data: dict[str, str]
) -> str:
    """Build jurisdiction subfile body (ZW, ZN, ZC, etc.)."""
    order_key = f"_field_order_{designator.lower()}"
    # Fields that must always be emitted even when their value is empty
    always_emit = set(config.get(f"_always_emit_{designator.lower()}", []))

    if order_key in config:
        lines = [designator]
        for fid in config[order_key]:
            val = field_data.get(fid, "").strip()
            if val or fid in always_emit:
                lines.append(f"{fid}{val}")
        return "\n".join(lines) + "\n"

    # Legacy jurisdiction_fields
    lines = [designator]
    for field_def in config.get("jurisdiction_fields", []):
        fid = field_def["id"]
        val = field_data.get(fid, "").strip()
        if val:
            lines.append(f"{fid}{val}")
    return "\n".join(lines) + "\n"
