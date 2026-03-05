import random
from typing import Dict, Any

def compute_fields(data: Dict[str, Any], config: Dict[str, Any]) -> Dict[str, str]:
    """
    Computes Florida specific barcode fields including auto-derivations and Subfile ZF mappings.
    """
    out = {}
    
    # Base user inputs
    for key, val in data.items():
        if val is not None and not str(key).startswith("_"):
            out[key] = str(val).upper().strip()

    # 1. Name truncations: FL defaults to 'N' instead of 'U' like GA
    out["DDE"] = "N"
    out["DDF"] = "N"
    out["DDG"] = "N"

    # 2. Hardcoded / Defaults
    out["DCG"] = "USA"
    out["DAJ"] = "FL"
    out["DDA"] = "F" # Compliance Type F
    
    # Determine DAD (Middle Name) based on input, FL sets it to 'NONE' if blank
    if not out.get("DAD") or out.get("DAD") == "":
        out["DAD"] = "NONE"

    # 3. Format Height
    if "DAU" in out:
        try:
            h = int(out["DAU"])
            out["DAU"] = f"{h:03d} IN"
        except ValueError:
            pass
            
    # 4. Dates. Ensure MMDDYYYY format
    for k in ["DBB", "DBD", "DBA"]:
        if k in out and len(out[k]) == 8:
            pass # Keep as is if already 8 chars
            
    # Remove hyphens in zip codes
    if "DAK" in out:
        out["DAK"] = out["DAK"].replace("-", "")

    # 5. Missing Field Generators
    # Document Discriminator DCF is 13 chars in Florida samples usually. 
    # Example format: N322108265187
    if not out.get("DCF"):
        r1 = random.choice("ABCDEFGHIJKLMNOPQRSTUVWXYZ")
        r2 = "".join(str(random.randint(0, 9)) for _ in range(12))
        out["DCF"] = f"{r1}{r2}"
        
    # Inventory Control Number DCK is 16 chars in FL. Starts with 0100
    if not out.get("DCK"):
        r = "".join(str(random.randint(0, 9)) for _ in range(12))
        out["DCK"] = f"0100{r}"

    # 6. ZF Custom Subfile mapping
    # ZFC is "SAFE DRIVER" or empty based on UI dropdown.
    out["C"] = data.get("ZFC", "SAFE DRIVER")
    
    # ZFJ holds a custom 10 digit number.
    if not out.get("J"):
         out["J"] = "".join(str(random.randint(0, 9)) for _ in range(10))

    return out
