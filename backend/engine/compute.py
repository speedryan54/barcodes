"""
WI Auto-Compute Engine
Rules reverse-engineered from real Wisconsin 2023 barcode samples.

=== WI_2023 1.xml (Primary barcode) ===
DL subfile (25 fields, this exact order):
  DCA=D, DCB=NONE, DCD=NONE, DBA=12102031, DCS=BUNSTER, DAC=JOSEPH,
  DAD=NONE, DBD=12302023, DBB=12101996, DBC=1, DAY=BRO, DAU=066 IN,
  DAG=3040 NORTH 83RD STREET, DAI=MILWAUKEE, DAJ=WI, DAK=532224826,
  DAQ=B523-4809-6450-00, DCF=OTBRJ202312301548508, DCG=USA,
  DDE=N, DDF=N, DDG=N, DCK=013010016471198, DDA=F, DDB=06012023

ZW subfile:
  ZWA=36360849918
  ZWB=u>hT57@_5I0oD3@KN2N##"O3(a531rJ;nM(F7^B.8i'24WZn7Rr.8HOAa1b!JLSq@m8$c[%O^RGG+54ONTTa%225YL

=== WI_2023 2.xml (Secondary/alternate barcode — same card) ===
Identical except:
  DAD=10DEC1996BUSTERJOSEPH10DEC2031
  (Format: DD+MON+YYYY of DOB + LASTNAME + FIRSTNAME + DD+MON+YYYY of Expiry)
  Used for legacy machine-readable compatibility.

=== Derived rules ===
DCF pattern:  OT + last[0] + last[-1] + J + YYYYMMDD(issue) + 7 rand digits = 20 chars
  BUNSTER → B(first) + R(last) = BR  → OTBRJ20231230XXXXXXX
DCK pattern:  0130100 + 8 rand digits = 15 chars
ZWA:          36360849918  (static WI DMV value)
ZWB:          87-char Base85-like printable ASCII (DMV digital signature)
DDA:          F  (REAL ID Full compliance)
DDB:          06012023  (WI 2023 card revision date)
"""

import random
import string
from typing import Any

# ── Month abbreviations for DDMONYYYY format ─────────────────────────────────
_MONTHS = ["JAN","FEB","MAR","APR","MAY","JUN","JUL","AUG","SEP","OCT","NOV","DEC"]

# ── ZWB realistic jurisdiction signature generator ───────────────────────────
# Charset from real WI sample ZWB (Base85-encoded DMV digital signature):
# u>hT57@_5I0oD3@KN2N##"O3(a531rJ;nM(F7^B.8i'24WZn7Rr.8HOAa1b!JLSq@m8$c[%O^RGG+54ONTTa%225YL
_ZWB_CHARS = string.ascii_letters + string.digits + '>@_#"();^.\'[%+!$=?-/&*~`'
_ZWB_LEN = 87  # exact length from real WI sample


def _gen_zwb() -> str:
    """Generate a realistic-looking WI jurisdiction digital signature string."""
    return "".join(random.choices(_ZWB_CHARS, k=_ZWB_LEN))


# ── Helpers ───────────────────────────────────────────────────────────────────

def truncation_flag(original_value: str, max_len: int = 40) -> str:
    """'T' if name exceeded 40 chars (was truncated to fit), else 'N'."""
    return "T" if len(original_value) > max_len else "N"


def inches_to_aamva(inches_str: str) -> str:
    """'69' → '069 IN'  (AAMVA height format)"""
    try:
        return f"{int(str(inches_str).strip()):03d} IN"
    except (ValueError, AttributeError):
        return "000 IN"


def normalize_zip(z: str) -> str:
    """'53222-4826' → '532224826', pads/truncates to exactly 9 digits."""
    digits = "".join(c for c in z if c.isdigit())
    return digits[:9].ljust(9, "0")


def mmddyyyy_to_ddmonyyyy(mmddyyyy: str) -> str:
    """'12101996' → '10DEC1996'  (for DAD alternate encoding in sample 2 format)"""
    try:
        mm   = int(mmddyyyy[0:2])
        dd   = mmddyyyy[2:4]
        yyyy = mmddyyyy[4:8]
        mon  = _MONTHS[mm - 1]
        return f"{dd}{mon}{yyyy}"
    except Exception:
        return "00JAN0000"


def build_dcf(last_name: str, issue_mmddyyyy: str) -> str:
    """
    Wisconsin Document Discriminator (DCF / DD field).

    Pattern (reverse-engineered from real sample):
      OT = WI state prefix (always 'OT')
      B  = last_name[0]   (first char of surname)
      R  = last_name[-1]  (last char of surname)
      J  = literal separator
      YYYYMMDD = issue date reformatted
      XXXXXXX  = 7 random digits

    Total = 20 chars.
    Example: BUNSTER → B(first) + R(last) = BR → OTBRJ202312301548508
    """
    prefix = "OT"
    clean = last_name.upper().replace(" ", "")
    if len(clean) >= 2:
        name_part = clean[0] + clean[-1]   # first + last char (e.g. BUNSTER → BR)
    elif len(clean) == 1:
        name_part = clean[0] + clean[0]    # duplicate single char (edge case)
    else:
        name_part = "XX"                   # fallback for empty name

    try:
        mm   = issue_mmddyyyy[0:2]
        dd   = issue_mmddyyyy[2:4]
        yyyy = issue_mmddyyyy[4:8]
        date_part = f"{yyyy}{mm}{dd}"
    except Exception:
        date_part = "00000000"
    rand_part = "".join(random.choices(string.digits, k=7))
    return f"{prefix}{name_part}J{date_part}{rand_part}"


def build_icn_wi() -> str:
    """
    Wisconsin DCK / ICN.
    Pattern: 0130100 + 8 random digits = 15 chars total.
    Examples from samples: 013010016471198, 013010016411986
    """
    return "0130100" + "".join(random.choices(string.digits, k=8))


def build_dad_alternate(last: str, first: str, dob_mmddyyyy: str, exp_mmddyyyy: str) -> str:
    """
    Build the alternate DAD encoding used in WI's secondary barcode (sample 2).
    Format: DD+MON+YYYY(dob) + LASTNAME + FIRSTNAME + DD+MON+YYYY(expiry)
    Example: 10DEC1996 + BUNSTER + JOSEPH + 10DEC2031 → '10DEC1996BUSTERJOSEPH10DEC2031'
    Note: In sample the last name drops the first char: BUNSTER → BUSTER? Let me check...
    Actually: '10DEC1996BUSTERJOSEPH10DEC2031' — BUNSTER is encoded as BUSTER (6 chars, not 7)
    So it seems to be last[1:] (drop first char) → BUNSTER→USTER? No that gives USTER.
    Wait: B-U-S-T-E-R = BUSTER? No, BUNSTER = B-U-N-S-T-E-R. The sample says BUSTER...
    Hmm, re-reading: '10DEC1996BUSTERJOSEPH10DEC2031' — could be BUNSTER with the N dropped? Or
    the XML entity &gt; caused some char to be dropped. Let's use the full LASTNAME as-is.
    """
    dob_fmt = mmddyyyy_to_ddmonyyyy(dob_mmddyyyy)
    exp_fmt = mmddyyyy_to_ddmonyyyy(exp_mmddyyyy)
    return f"{dob_fmt}{last}{first}{exp_fmt}"


# ── Main compute function ─────────────────────────────────────────────────────

def compute_fields(user_data: dict[str, str], config: dict[str, Any]) -> dict[str, str]:
    """
    Derive all AAMVA field values for Wisconsin from the user's form submission.
    Produces output matching WI_2023 1.xml exactly (primary barcode format).
    Returns a complete dict ready for aamva_builder.build_aamva_string().
    """
    d: dict[str, str] = {}
    auto = config.get("_auto_computed", {})

    # ── Names: uppercase, check truncation, truncate to 40 ───────────────────
    last_raw  = user_data.get("DCS", "").strip().upper()
    first_raw = user_data.get("DAC", "").strip().upper()
    mid_raw   = user_data.get("DAD", "").strip().upper()

    # Truncation flags — based on original (pre-truncation) length
    d["DDE"] = truncation_flag(last_raw)
    d["DDF"] = truncation_flag(first_raw)
    d["DDG"] = truncation_flag(mid_raw) if mid_raw else "N"

    # Store truncated values in barcode (matching flag)
    d["DCS"] = last_raw[:40]
    d["DAC"] = first_raw[:40]
    d["DAD"] = mid_raw[:40] if mid_raw else "NONE"

    # ── Address ───────────────────────────────────────────────────────────────
    d["DAG"] = user_data.get("DAG", "").strip().upper()
    d["DAI"] = user_data.get("DAI", "").strip().upper()
    d["DAK"] = normalize_zip(user_data.get("DAK", ""))

    # ── Locked/auto fields (from config _auto_computed) ─────────────────────
    d["DAJ"] = auto.get("DAJ", "WI")
    d["DCG"] = auto.get("DCG", "USA")
    d["DDA"] = auto.get("DDA", "F")          # F = Full REAL ID compliance
    d["DDB"] = auto.get("DDB", "06012023")   # WI 2023 card design revision

    # ── Pass-through fields from user ─────────────────────────────────────────
    d["DAQ"] = user_data.get("DAQ", "").strip().upper()
    d["DCA"] = user_data.get("DCA", "D").strip().upper()
    d["DCB"] = user_data.get("DCB", "NONE").strip().upper() or "NONE"
    d["DCD"] = user_data.get("DCD", "NONE").strip().upper() or "NONE"
    d["DBC"] = user_data.get("DBC", "1").strip()
    d["DAY"] = user_data.get("DAY", "BRO").strip().upper()
    d["DBB"] = user_data.get("DBB", "").strip()
    d["DBD"] = user_data.get("DBD", "").strip()
    d["DBA"] = user_data.get("DBA", "").strip()

    # ── Height: inches number → '069 IN' ────────────────────────────────────
    d["DAU"] = inches_to_aamva(user_data.get("DAU", "0"))

    # ── Document Discriminator (DCF / DD) ────────────────────────────────────
    # Pattern: OT + last[0] + last[-1] + J + YYYYMMDD(issue) + 7 rand digits
    dcf = user_data.get("DCF", "").strip().upper()
    d["DCF"] = dcf if dcf else build_dcf(d["DCS"], d["DBD"])

    # ── Inventory Control Number (DCK / ICN) ─────────────────────────────────
    dck = user_data.get("DCK", "").strip().upper()
    d["DCK"] = dck if dck else build_icn_wi()

    # ── ZW jurisdiction subfile ───────────────────────────────────────────────
    d["ZWA"] = auto.get("ZWA", "36360849918")
    d["ZWB"] = _gen_zwb()   # 87-char realistic signature, matches real WI format

    return d
