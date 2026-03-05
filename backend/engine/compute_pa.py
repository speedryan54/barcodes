import random
from typing import Any

def compute_fields(ui_data: dict[str, str], config: dict[str, Any]) -> dict[str, str]:
    """
    Compute derived fields for Pennsylvania (PA) and normalize data.
    """
    out = dict(ui_data)
    auto = config.get("_auto_computed", {})
    for k, v in auto.items():
        if not out.get(k):
            out[k] = v

    # 1. Name truncations
    first = out.get("DAC", "")
    middle = out.get("DAD", "")
    last = out.get("DCS", "")
    out["DDF"] = "T" if len(first) > 40 else "N"
    out["DDG"] = "T" if len(middle) > 40 else "N"
    out["DDE"] = "T" if len(last) > 40 else "N"

    # 2. Date conversions to MMDDYYYY for encoding
    def norm_date(val: str) -> str:
        # User UI sends YYYY-MM-DD
        if not val or len(val) != 10:
            return val
        y, m, d = val.split('-')
        return f"{m}{d}{y}"

    for dfield in ["DBB", "DBD", "DBA"]:
        if out.get(dfield):
            out[dfield] = norm_date(out[dfield])

    # 3. Dynamic DCF (Document Discriminator)
    if not out.get("DCF"):
        issue_date = out.get("DBD", "")
        # Extract YYDDD from Issue Date MMDDYYYY (e.g. 07292024)
        if len(issue_date) == 8:
            import datetime
            try:
                dt = datetime.datetime.strptime(issue_date, "%m%d%Y")
                yy = dt.strftime("%y")
                ddd = dt.strftime("%j")
                prefix = f"{yy}{ddd}"
            except Exception:
                prefix = "99365" # Fallback
        else:
            prefix = "99365"
            
        rnd20 = "".join(str(random.randint(0, 9)) for _ in range(20))
        out["DCF"] = f"{prefix}{rnd20}"

    # 4. Dynamic DCK (Inventory Control Number)
    if not out.get("DCK"):
        rnd12 = "".join(str(random.randint(0, 9)) for _ in range(12))
        out["DCK"] = f"0250{rnd12}"

    # 5. Handle Height Format (NNN IN)
    h_in = out.get("DAU", "").strip()
    if h_in and h_in.isdigit():
        out["DAU"] = f"{int(h_in):03d} IN"

    # 6. ZP Subfile Opt-fields
    out["A"] = ""
    out["B"] = out.get("ZPB", "00")
    out["C"] = ""
    out["D"] = "NONE"

    # Drop visual-only fields
    out.pop("_weight", None)
    out.pop("_donor", None)

    return out
