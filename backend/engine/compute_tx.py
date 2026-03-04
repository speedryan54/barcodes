"""
TX Auto-Compute Engine
Rules reverse-engineered from real Texas 2020 barcode samples.

DCF pattern: 20 digits, invariably starts with 00629... 
DCK pattern: 11 digits, invariably starts with 10000...
ZTA: Optional field A (Donor status, N or Y)
"""

import random
import string
from typing import Any

def truncation_flag(original_value: str, max_len: int = 40) -> str:
    """'T' if name exceeded max_len chars (was truncated to fit), else 'N'."""
    return "T" if len(original_value) > max_len else "N"

def inches_to_aamva(inches_str: str) -> str:
    """'69' → '069 IN' or '069 in' (TX uses '069 in' mostly, but uppercase is safer per AAMVA)"""
    try:
        return f"{int(str(inches_str).strip()):03d} in"
    except (ValueError, AttributeError):
        return "000 in"

def normalize_zip(z: str) -> str:
    """'77033-4156' → '770334156', pads/truncates to exactly 9 digits."""
    digits = "".join(c for c in z if c.isdigit())
    return digits[:9].ljust(9, "0")

def build_dcf_tx() -> str:
    """
    Texas Document Discriminator (DCF).
    Pattern from samples: 00629 + 15 random digits = 20 chars total.
    """
    return "00629" + "".join(random.choices(string.digits, k=15))

def build_icn_tx() -> str:
    """
    Texas Inventory Control Number (DCK / ICN).
    Pattern from samples: 10000 + 6 random digits = 11 chars total.
    """
    return "10000" + "".join(random.choices(string.digits, k=6))

def compute_fields(user_data: dict[str, str], config: dict[str, Any]) -> dict[str, str]:
    """
    Derive all AAMVA field values for Texas from the user's form submission.
    """
    d: dict[str, str] = {}
    auto = config.get("_auto_computed", {})

    # ── Names: uppercase, check truncation, truncate to 40 ───────────────────
    last_raw  = user_data.get("DCS", "").strip().upper()
    first_raw = user_data.get("DAC", "").strip().upper()
    mid_raw   = user_data.get("DAD", "").strip().upper()

    d["DDE"] = truncation_flag(last_raw)
    d["DDF"] = truncation_flag(first_raw)
    d["DDG"] = truncation_flag(mid_raw) if mid_raw else "N"

    d["DCS"] = last_raw[:40]
    d["DAC"] = first_raw[:40]
    d["DAD"] = mid_raw[:40] if mid_raw else "NONE"

    # ── Address ───────────────────────────────────────────────────────────────
    d["DAG"] = user_data.get("DAG", "").strip().upper()
    d["DAI"] = user_data.get("DAI", "").strip().upper()
    d["DAK"] = normalize_zip(user_data.get("DAK", ""))

    # ── Locked/auto fields ────────────────────────────────────────────────────
    d["DAJ"] = auto.get("DAJ", "TX")
    d["DCG"] = auto.get("DCG", "USA")
    d["DDA"] = auto.get("DDA", "F")
    d["DDB"] = auto.get("DDB", "02232020")

    # ── Pass-through fields from user ─────────────────────────────────────────
    d["DAQ"] = user_data.get("DAQ", "").strip().upper()
    d["DCA"] = user_data.get("DCA", "C").strip().upper()
    d["DCB"] = user_data.get("DCB", "NONE").strip().upper() or "NONE"
    d["DCD"] = user_data.get("DCD", "NONE").strip().upper() or "NONE"
    d["DBC"] = user_data.get("DBC", "1").strip()
    d["DAY"] = user_data.get("DAY", "BRO").strip().upper()
    d["DAZ"] = user_data.get("DAZ", "BLK").strip().upper()
    d["DCL"] = user_data.get("DCL", "U").strip().upper()
    d["DBB"] = user_data.get("DBB", "").strip()
    d["DBD"] = user_data.get("DBD", "").strip()
    d["DBA"] = user_data.get("DBA", "").strip()
    
    # Weight
    weight_val = user_data.get("DAW", "0").strip()
    d["DAW"] = weight_val if weight_val else "0"

    # Name Suffix (DCU) exists in some UI but is not outputted in TX sample XMLs 
    # unless it's present. If DCU is not in _field_order_dl, aamva_builder will ignore it.
    
    # ── Height ────────────────────────────────────────────────────────────────
    d["DAU"] = inches_to_aamva(user_data.get("DAU", "0"))

    # ── Identifiers ───────────────────────────────────────────────────────────
    dcf = user_data.get("DCF", "").strip().upper()
    d["DCF"] = dcf if dcf else build_dcf_tx()

    dck = user_data.get("DCK", "").strip().upper()
    d["DCK"] = dck if dck else build_icn_tx()

    # ── ZT jurisdiction subfile ───────────────────────────────────────────────
    # Donor status (ZTA) - Map Y to Y, else N
    donor_val = user_data.get("ZTA", "N").strip().upper()
    d["A"] = "Y" if donor_val == "Y" else "N"

    return d
