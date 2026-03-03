"""
AAMVA String Builder

Constructs the raw AAMVA barcode string from user data and state config.
This is the heart of the compiler — fully config-driven, works for any state.

AAMVA Header Structure (version >= 3):
    @\n\x1e\r     — 4-byte start sentinel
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
    Build the raw AAMVA string from user data + state config.

    Args:
        field_data: dict mapping element IDs to values (e.g. {"DCS": "SMITH", ...})
        config: state config dict loaded from JSON

    Returns:
        The complete raw AAMVA string ready for PDF417 encoding.
    """
    iin = str(config["iin"]).zfill(6)
    aamva_ver = str(config["aamva_version"]).zfill(2)
    jur_ver = str(config["jurisdiction_version"]).zfill(2)
    jur_subfile = config.get("jurisdiction_subfile", "")

    # --- Build subfile bodies ---
    subfiles: list[tuple[str, str]] = []

    # DL subfile
    dl_body = _build_subfile_body("DL", config.get("dl_fields", []), field_data)
    subfiles.append(("DL", dl_body))

    # Jurisdiction subfile (if configured)
    if jur_subfile and config.get("jurisdiction_fields"):
        jur_body = _build_subfile_body(
            jur_subfile, config.get("jurisdiction_fields", []), field_data
        )
        subfiles.append((jur_subfile, jur_body))

    num_entries = str(len(subfiles)).zfill(2)

    # --- Calculate header size ---
    # Fixed: sentinel(4) + "ANSI "(5) + IIN(6) + version(2) + jur_ver(2) + entries(2) = 21
    # Per subfile index entry: designator(2) + offset(4) + length(4) = 10
    header_fixed_size = 21 + len(subfiles) * 10

    # --- Calculate subfile offsets ---
    cursor = header_fixed_size
    subfile_meta: list[tuple[str, int, int]] = []
    for designator, body in subfiles:
        byte_len = len(body.encode("ascii", errors="replace"))
        subfile_meta.append((designator, cursor, byte_len))
        cursor += byte_len

    # --- Assemble header ---
    header = f"\x40\x0a\x1e\x0dANSI {iin}{aamva_ver}{jur_ver}{num_entries}"
    for designator, offset, length in subfile_meta:
        header += f"{designator}{str(offset).zfill(4)}{str(length).zfill(4)}"

    # --- Combine header + bodies ---
    body_all = "".join(body for _, body in subfiles)
    return header + body_all


def _build_subfile_body(
    designator: str,
    field_defs: list[dict[str, Any]],
    field_data: dict[str, str],
) -> str:
    """
    Build a single subfile body (e.g. DL or ZW).

    Each subfile starts with its designator, followed by
    element lines: {ID}{VALUE}\n
    """
    lines = [designator]

    for field_def in field_defs:
        fid = field_def["id"]
        # Use submitted value, or default, or skip if empty and optional
        value = field_data.get(fid, "").strip()
        if not value:
            value = field_def.get("default", "")
        if not value and not field_def.get("required", False):
            continue  # skip empty optional fields
        lines.append(f"{fid}{value}")

    return "\n".join(lines) + "\n"
