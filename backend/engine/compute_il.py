import random
from typing import Dict, Any

def compute_fields(data: Dict[str, Any], config: Dict[str, Any]) -> Dict[str, str]:
    """
    Computes Illinois specific barcode fields including auto-derivations and Subfile ZI mappings.
    Respects user-provided inputs for DD and ICN.
    """
    out = {}
    
    # Base user inputs (ignore visual-only fields starting with _)
    for key, val in data.items():
        if val is not None and not str(key).startswith("_"):
            out[key] = str(val).upper().strip()

    # 1. Name truncations: IL defaults to 'N'
    out["DDE"] = "N"
    out["DDF"] = "N"
    out["DDG"] = "N"

    # 2. Hardcoded / Defaults
    out["DCG"] = "USA"
    out["DAJ"] = "IL"
    out["DDB"] = "09172015" # Consistent revision date from samples
    
    # Real ID Mapping: Y -> F (Compliant), N -> N (Non-compliant)
    is_real = data.get("_real_id", "Y") == "Y"
    out["DDA"] = "F" if is_real else "N"
    
    # Determine DAD (Middle Name) based on input, IL sets it to 'NONE' if blank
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
        # Zero-pad to 9 if 5 digits (IL format e.g. 604400000)
        if len(out["DAK"]) == 5:
            out["DAK"] += "0000"

    # 5. Missing Field Generators (Only auto-calculate if user hasn't provided them)
    # Document Discriminator DCF 
    # Example format: 20241226872DZ9412 -> [IssueDate][Random9]
    if not out.get("DCF"):
        issue = out.get("DBD", "20240101")
        r = "".join(random.choice("ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789") for _ in range(9))
        out["DCF"] = f"{issue}{r}"
        
    # Inventory Control Number DCK 
    # Example format: S17456006813ILSPJV01 -> [DLNumber]IL[Random4]01
    if not out.get("DCK"):
        dl = out.get("DAQ", "000000000000")
        r = "".join(random.choice("ABCDEFGHIJKLMNOPQRSTUVWXYZ") for _ in range(4))
        out["DCK"] = f"{dl}IL{r}01"

    # 6. ZI Custom Subfile mapping
    # A is "ORG" if Donor, else empty. B, C, D are empty.
    is_donor = data.get("_donor", "N") == "Y"
    out["A"] = "ORG" if is_donor else ""
    out["B"] = ""
    out["C"] = ""
    out["D"] = ""

    return out
