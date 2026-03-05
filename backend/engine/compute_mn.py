import random
from typing import Dict, Any

def compute_fields(data: Dict[str, Any], config: Dict[str, Any]) -> Dict[str, str]:
    """
    Computes Minnesota specific barcode fields (AAMVA v9) including auto-derivations and Subfile ZM mappings.
    Respects user-provided inputs for DD and ICN.
    """
    out = {}
    
    # Base user inputs (ignore visual-only fields starting with _)
    for key, val in data.items():
        if val is not None and not str(key).startswith("_"):
            out[key] = str(val).upper().strip()

    # 1. Name truncations: MN defaults to 'N'
    out["DDE"] = "N"
    out["DDF"] = "N"
    out["DDG"] = "N"

    # 2. Hardcoded / Defaults
    out["DCG"] = "USA"
    out["DAJ"] = "MN"
    out["DDB"] = "10232017"
    
    # Determine DAD (Middle Name). MN outputs 'NONE' manually if not provided.
    if not out.get("DAD") or out.get("DAD") == "":
        out["DAD"] = "NONE"

    # Determine DAH (Secondary Address Box)
    if not out.get("DAH"):
        out["DAH"] = ""
        
    # Real ID is mathematically locked mapping to F due to MN rules in the payload sample format
    out["DDA"] = "F" 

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
    # Example format: 00000003275291 (Minnesota locks to 14 numbers, padded left using zeroes)
    if not out.get("DCF"):
        r_num = "".join(random.choice("0123456789") for _ in range(7))
        out["DCF"] = f"0000000{r_num}"
        
    # Inventory Control Number DCK 
    # Example format: N800232449179500104301 -> [DLNumber][10 Random Digits]01 (Actually 9 random digits from U5277972586830126101? Wait.
    # MN ICN payload structural check:
    # 1. H426189956790 01209 01 -> len(13) + len(5) + len(2) = 20 total alphanumeric.
    # 2. U527797258683 01261 01 -> len(13) + len(5) + len(2) = 20 total.
    # We will build logic: Base ID length + 5 random digits + 01.
    if not out.get("DCK"):
        dl = out.get("DAQ", "0000000000000")
        r = "".join(random.choice("0123456789") for _ in range(5))
        out["DCK"] = f"{dl}{r}01"

    # 6. ZM Custom Subfile mapping Flags. MN uses N for both in standard compliances. 
    out["A"] = "N"
    out["B"] = "N"

    return out
