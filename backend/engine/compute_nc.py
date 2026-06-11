import random
import string
from typing import Dict, Any


def compute_fields(data: Dict[str, Any], config: Dict[str, Any]) -> Dict[str, str]:
    """
    Computes North Carolina specific barcode fields (AAMVA v08 / Rev. 10/24/2014).

    NC uses 2 subfiles: DL + ZN.
    Ground truth: real.xml (Nathan Larason, issued 2020-05-14).

    Derivations:
    - Truncation flags: DDE, DDF, DDG → 'N'
    - Middle name: empty → 'NONE', compound names (comma-sep) are preserved
    - Height: integer inches → '072 in' format
    - ZIP: strips hyphen → 9-digit string
    - DCF (DD): auto 10-digit numeric if not provided
    - DCK (ICN): auto [DAQ][NC][5 alphanum][01] if not provided
    - DDK (Organ Donor): maps from _donor ('Y' → '1', 'N' → not included)
    - DCL (Race): from _race field, defaults to 'U'
    - DDA (Compliance): always 'N' for this rev
    - DDB (Card Revision Date): always '10242014'
    - DAJ, DCG: always 'NC', 'USA'
    - ZN subfile: A='', B='', C='0', D='N'
    """
    out: Dict[str, str] = {}

    # ── 1. Copy all user inputs (skip UI-only _ fields) ──────────────────────
    for key, val in data.items():
        if val is not None and not str(key).startswith("_"):
            out[key] = str(val).upper().strip()

    # ── 2. Name truncation flags ──────────────────────────────────────────────
    out["DDE"] = "N"
    out["DDF"] = "N"
    out["DDG"] = "N"

    # ── 3. Middle name ────────────────────────────────────────────────────────
    # Preserve compound middle names (e.g. "Ronald,James" from real.xml).
    # Empty → 'NONE' (consistent with mc1.xml pattern)
    dad = out.get("DAD", "").strip()
    if not dad:
        out["DAD"] = "NONE"
    # else: preserve as-is (already uppercased)

    # ── 4. Height: integer inches → '072 in' ─────────────────────────────────
    if "DAU" in out:
        val = out["DAU"].replace(" IN", "").replace(" in", "").strip()
        try:
            out["DAU"] = f"{int(val):03d} in"
        except ValueError:
            pass  # keep as-is if already formatted

    # ── 5. ZIP: strip hyphen → 9-digit ───────────────────────────────────────
    if "DAK" in out:
        out["DAK"] = out["DAK"].replace("-", "").replace(" ", "")
        # Zero-pad to 9 if only 5 digits given
        if len(out["DAK"]) == 5:
            out["DAK"] = out["DAK"] + "0000"

    # ── 6. Hardcoded NC constants ─────────────────────────────────────────────
    out["DAJ"] = "NC"
    out["DCG"] = "USA"
    out["DDA"] = "N"           # Non-REAL ID (matches real.xml)
    out["DDB"] = "10242014"    # Card Revision Date — Rev. 10/24/2014

    # ── 7. DCF — Document Discriminator ──────────────────────────────────────
    # NC pattern: 10-digit numeric string (e.g. '0027503673' from real.xml)
    if not out.get("DCF", "").strip():
        out["DCF"] = "".join(random.choice(string.digits) for _ in range(10))

    # ── 8. DCK — Inventory Control Number ────────────────────────────────────
    # NC pattern: [12-digit DL][NC][5 alphanum][01]
    # real.xml: 000045939999NC1YSL01  (5 chars = 1YSL0... wait, actually it's
    #           000045939999  NC  1YSL  01  → but 1YSL is 4 chars)
    # Actual from real: '000045939999NC1YSL01' = 12 + 2 + 4 + 2 = 20 chars
    # mc1:              '000006960789NCUU8L01' = 12 + 2 + 4 + 2 = 20 chars
    # Pattern confirmed: [DAQ(12)][NC(2)][4 UPPER_ALPHANUM][01(2)] = 20 total
    if not out.get("DCK", "").strip():
        dl = out.get("DAQ", "000000000000")[:12].zfill(12)
        rand_part = "".join(
            random.choice(string.ascii_uppercase + string.digits) for _ in range(4)
        )
        out["DCK"] = f"{dl}NC{rand_part}01"

    # ── 9. DCL — Race / Ethnicity ─────────────────────────────────────────────
    # Sourced from _race UI field; default 'U' (Unknown) matching real.xml
    race = str(data.get("_race", "") or "").strip().upper()
    out["DCL"] = race if race else "U"

    # ── 10. DDK — Organ Donor Indicator ──────────────────────────────────────
    # real.xml has DDK=1 (donor). Maps from _donor UI field.
    # '1' = donor, absent / not included if 'N'
    donor = str(data.get("_donor", "N") or "N").strip().upper()
    if donor == "Y":
        out["DDK"] = "1"
    # If N, DDK is omitted — the field_order_dl only emits it when present

    # ── 11. ZN subfile fields ─────────────────────────────────────────────────
    # From real.xml ZN subfile: A='', B='', C='0', D='N'
    # mc1.xml ZN: A='DUP', B='', C='0', D='N'
    # We default to the real.xml pattern (original issue, not duplicate)
    out["A"] = ""
    out["B"] = ""
    out["C"] = "0"
    out["D"] = "N"

    return out
