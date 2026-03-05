import random
from typing import Dict, Any

def compute_fields(data: Dict[str, Any], config: Dict[str, Any]) -> Dict[str, str]:
    """
    Computes Alabama specific barcode fields (AAMVA v4) including auto-derivations and Subfile ZA mappings.
    Respects user-provided inputs for DD and ICN.
    """
    out = {}
    
    # Base user inputs (ignore visual-only fields starting with _)
    for key, val in data.items():
        if val is not None and not str(key).startswith("_"):
            out[key] = str(val).upper().strip()

    # 1. Name truncations: AL defaults to 'U'
    out["DDE"] = "U"
    out["DDF"] = "U"
    out["DDG"] = "U"

    # 2. Hardcoded / Defaults
    out["DCG"] = "USA"
    out["DAJ"] = "AL"
    out["DDB"] = "04262022" 
    out["DCJ"] = "" # Audit info blank
    
    # Real ID Mapping: Y -> F (Compliant), N -> N (Non-compliant)
    is_real = data.get("_real_id", "Y") == "Y"
    out["DDA"] = "F" if is_real else "N"
    
    # Determine DAD (Middle Name)
    if not out.get("DAD") or out.get("DAD") == "":
        out["DAD"] = "NONE"

    # 3. Format Height
    if "DAU" in out:
        try:
            h = int(out["DAU"])
            out["DAU"] = f"{h:03d} in"
        except ValueError:
            pass
            
    # 4. Filter Zip
    if "DAK" in out:
        out["DAK"] = out["DAK"].replace("-", "")

    # 5. Missing Field Generators (Only auto-calculate if user hasn't provided them)
    # Document Discriminator DCF 
    if not out.get("DCF"):
        out["DCF"] = "NONE"
        
    # Inventory Control Number DCK 
    # Example format: 20779217351682307201 -> [DLNumber][10 Random Digits]01
    if not out.get("DCK"):
        dl = out.get("DAQ", "00000000")
        r = "".join(random.choice("0123456789") for _ in range(10))
        out["DCK"] = f"{dl}{r}01"

    # 6. ZA Custom Subfile mapping Flags. AL statically sets these markers in its schema.
    out["A"] = "Y"
    out["B"] = "N"
    out["C"] = ""
    out["D"] = "Y"
    out["E"] = ""
    out["F"] = ""

    return out
