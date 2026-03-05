import re
import random
from datetime import datetime

def compute_fields(data: dict, config: dict = None) -> dict:
    """
    Computes Ohio specific fields (AAMVA v09):
    - Weight Range (DCE) derived from Weight (DAW)
    - Weight KG (DAX) derived from Weight (DAW)
    - Name Truncations (DDE, DDF, DDG)
    - DCF (9 random digits if missing)
    - DCK (1 uppercase letter + 8 random digits if missing)
    - ZO Subfile field E duplicated from Expiration Date (DBA)
    - ZOA, ZOB defaults
    """
    computed = data.copy()

    # 1. Truncations
    def is_truncated(val, max_len):
        return "T" if len(val) > max_len else "N"
        
    last = computed.get("DCS", "")
    first = computed.get("DAC", "")
    middle = computed.get("DAD", "")
    
    computed["DDE"] = is_truncated(last, 40)
    computed["DDF"] = is_truncated(first, 40)
    
    if middle and middle.upper() != "NONE":
        computed["DDG"] = is_truncated(middle, 40)
    else:
        computed["DDG"] = "N"
        computed["DAD"] = "NONE"

    # 2. Format Dates
    for field in ["DBB", "DBD", "DBA"]:
        if field in computed and computed[field]:
            # Expecting YYYY-MM-DD from UI
            parts = computed[field].split("-")
            if len(parts) == 3:
                # Format to MMDDYYYY
                computed[field] = f"{parts[1]}{parts[2]}{parts[0]}"
                
    # 3. Handle Weights
    if "DAW" in computed and computed["DAW"]:
        try:
            pounds = int(computed["DAW"])
            # Calculate DAX (KG)
            kg = int(pounds * 0.453592)
            computed["DAX"] = f"{kg:03d}"
            
            # Calculate DCE (Weight Range)
            # 0=Up to 70, 1=71-100, 2=101-130, 3=131-160, 4=161-190, 5=191-220, 6=221-250, 7=251-280, 8=281 and over
            if pounds <= 70:
                computed["DCE"] = "0"
            elif pounds <= 100:
                computed["DCE"] = "1"
            elif pounds <= 130:
                computed["DCE"] = "2"
            elif pounds <= 160:
                computed["DCE"] = "3"
            elif pounds <= 190:
                computed["DCE"] = "4"
            elif pounds <= 220:
                computed["DCE"] = "5"
            elif pounds <= 250:
                computed["DCE"] = "6"
            elif pounds <= 280:
                computed["DCE"] = "7"
            else:
                computed["DCE"] = "8"
        except ValueError:
            computed["DCE"] = "4" # fallback
            computed["DAX"] = "076" # fallback

    # 4. Handle Height
    if "DAU" in computed and computed["DAU"]:
        # DAU comes as NNN from frontend 'height' component
        # Ohio strictly format it as 'NNN in'
        val = str(computed["DAU"]).replace(" in", "").strip()
        computed["DAU"] = f"{val:03} in"

    # 5. Handle Compliance (REAL ID vs Standard)
    if "DDA" not in computed or not computed["DDA"]:
        computed["DDA"] = "F" # Hardcoded in Samples F

    # 6. Generate DCF (9 random digits if empty)
    dcf = computed.get("DCF", "").strip()
    if not dcf:
        dcf = "".join([str(random.randint(0, 9)) for _ in range(9)])
    computed["DCF"] = dcf

    # 7. Generate DCK (1 Letter + 8 digits if empty)
    dck = computed.get("DCK", "").strip()
    if not dck:
        letter = chr(random.randint(65, 90)) # A-Z
        digits = "".join([str(random.randint(0, 9)) for _ in range(8)])
        dck = f"{letter}{digits}"
    computed["DCK"] = dck
    
    # 8. ZO Subfile (A, B, E)
    computed["ZOE"] = computed.get("DBA", "")
    computed["ZOA"] = "N"
    computed["ZOB"] = "N"

    # 9. Clear explicit empties
    for k in ["DCJ", "DDC", "DDL", "DAH", "DCN", "DCO", "DDH", "DDI", "DDJ", "ZOC", "ZOD", "ZOF", "ZOG", "ZOH", "ZOI", "ZOK", "ZOL"]:
        computed[k] = ""

    return computed
