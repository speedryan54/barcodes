import random

def compute_fields(data: dict, config: dict = None) -> dict:
    """
    Computes Georgia specific fields (AAMVA v09 / Jurisdiction v01):
    - Truncations (DDE, DDF, DDG) -> 'U'
    - Default Compliance (DDA) -> 'F'
    - DAJ  -> 'GA'        (Jurisdiction/State code — required in DL subfile)
    - DCG  -> 'USA'       (Country Identification — required in DL subfile)
    - DDB  -> '01022019'  (Card Revision Date — standard GA value)
    - DCF (18 digits) if missing
    - DCK (11 digits starting with 1000) if missing
    - Maps Address, City, State, Zip to ZG Subfile
    - Maps Donor (ZTA equivalent) to ZG A and B
    - Maps first 11 chars of DCF to ZG F
    """
    computed = data.copy()

    # 1. Truncations (Georgia sets these to 'U' in the samples)
    computed["DDE"] = "U"
    computed["DDF"] = "U"
    
    middle = computed.get("DAD", "")
    if middle and middle.upper() != "NONE":
        computed["DDG"] = "U"
    else:
        computed["DDG"] = "U"
        computed["DAD"] = "NONE"

    # 2. Format Dates
    for field in ["DBB", "DBD", "DBA"]:
        if field in computed and computed[field]:
            parts = computed[field].split("-")
            if len(parts) == 3:
                computed[field] = f"{parts[1]}{parts[2]}{parts[0]}"
                
    # 3. Handle Height (NNN in)
    if "DAU" in computed and computed["DAU"]:
        val = str(computed["DAU"]).replace(" in", "").strip()
        computed["DAU"] = f"{int(val):03} in"

    # 4. Generate DCF (18 digits) if empty
    dcf = computed.get("DCF", "").strip()
    if not dcf:
        dcf = "".join([str(random.randint(0, 9)) for _ in range(18)])
    computed["DCF"] = dcf

    # 5. Generate DCK (1000 + 7 random digits) if empty
    dck = computed.get("DCK", "").strip()
    if not dck:
        dck = "1000" + "".join([str(random.randint(0, 9)) for _ in range(7)])
    computed["DCK"] = dck
    
    # 6. Auto-computed constants (declared in GA.json _auto_computed but applied here)
    # DAJ — Jurisdiction/State Code (used in DL subfile Address - Jurisdiction Code)
    computed["DAJ"] = "GA"
    # DCG — Country Identification
    computed["DCG"] = "USA"
    # DDB — Card Revision Date (fixed value for Georgia cards)
    computed["DDB"] = "01022019"
    # Compliance
    if "DDA" not in computed or not computed["DDA"]:
        computed["DDA"] = "F"

    # 7. ZG Subfile Mapping
    # Donor
    donor = computed.get("_donor", "N").strip().upper()
    computed["A"] = donor
    computed["B"] = "Y" if donor == "Y" else "N"
    
    # Address Mapping
    computed["D"] = computed.get("ZGD", "FULTON").upper()
    computed["E"] = "Y"
    computed["F"] = computed["DCF"][:11]
    computed["G"] = "8638069400000"
    computed["H"] = "INT"
    computed["I"] = computed.get("DAG", "").upper()
    computed["J"] = computed.get("DAI", "").upper()
    computed["K"] = computed.get("DAJ", "GA").upper()
    computed["L"] = computed.get("DAK", "")
    computed["M"] = "N"

    return computed
