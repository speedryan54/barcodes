"""
Quick smoke-test for NC barcode engine using Nathan Larason's real.xml values.
Run from backend/: python test_nc.py
"""
import sys, os
sys.path.insert(0, os.path.dirname(__file__))

from engine.compute_nc import compute_fields
from engine.config_loader import ConfigLoader
from engine.compiler import compile_barcode

# ── Nathan Larason's data from real.xml ───────────────────────────────────────
user_data = {
    "DAQ": "000045939999",       # DL Number
    "DAC": "Nathan",             # First
    "DCS": "Larason",            # Last
    "DAD": "Ronald",             # Middle
    "DBB": "07191990",           # DOB
    "DBD": "05142020",           # Issue
    "DBA": "07192028",           # Expiry
    "DBC": "1",                  # Sex (M)
    "DAU": "72",                 # Height (inches)
    "DAY": "GRN",                # Eyes
    "DAZ": "BRO",                # Hair
    "DAG": "520 Collinwood Dr",  # Address
    "DAI": "Raeford",            # City
    "DAK": "28376-7244",         # ZIP
    "DCA": "C",                  # Class
    "DCB": "NONE",               # Restrictions
    "DCD": "NONE",               # Endorsement
    "DCF": "0027503673",         # DD (from real.xml)
    "DCK": "000045939999NC1YSL01", # ICN (from real.xml)
    "_donor": "Y",               # Organ donor
    "_race": "U",                # Race
    "_compliance": "N",          # Non-REAL ID (real.xml was N)
    "_dup": "",                  # Not a duplicate
}

loader = ConfigLoader(os.path.join(os.path.dirname(__file__), "configs"))
config = loader.get("NC")
assert config is not None, "NC config not found!"

# Test compute_fields
computed = compute_fields(user_data, config)

print("=== Computed Fields ===")
for k, v in sorted(computed.items()):
    print(f"  {k:6s} = {repr(v)}")

# Assertions
assert computed["DAJ"]  == "NC",          f"DAJ: {computed['DAJ']}"
assert computed["DCG"]  == "USA",         f"DCG: {computed['DCG']}"
assert computed["DDA"]  == "N",           f"DDA: {computed['DDA']}"  # N because _compliance='N'
assert computed["DDB"]  == "10242014",    f"DDB: {computed['DDB']}"
assert computed["DAU"]  == "072 in",      f"DAU: {computed['DAU']}"
assert computed["DAK"]  == "283767244",   f"DAK: {computed['DAK']}"
assert computed["DDE"]  == "N",           f"DDE: {computed['DDE']}"
assert computed["DDF"]  == "N",           f"DDF: {computed['DDF']}"
assert computed["DDG"]  == "N",           f"DDG: {computed['DDG']}"
assert computed["DDK"]  == "1",           f"DDK: {computed['DDK']}"
assert computed["DCL"]  == "U",           f"DCL: {computed['DCL']}"
assert computed["DCF"]  == "0027503673",  f"DCF: {computed['DCF']}"
assert computed["DCK"]  == "000045939999NC1YSL01", f"DCK: {computed['DCK']}"
assert computed["C"]    == "0",           f"ZN C: {computed['C']}"
assert computed["D"]    == "N",           f"ZN D: {computed['D']}"
assert "A" in computed,                   "ZN A field must always be present"
assert "B" in computed,                   "ZN B field must always be present"

print("\n[PASS] All field assertions passed!")

# Test full compile
print("\n=== Full Compile ===")
try:
    result = compile_barcode("NC", user_data, config, skip_validation=True)
    print(f"  State:   {result.state_name}")
    print(f"  Raw len: {len(result.raw_aamva)} chars")
    print(f"  PNG b64: {len(result.png_base64)} chars")
    print(f"  Size:    {result.barcode_width}x{result.barcode_height}px")
    print("\n[PASS] Barcode compiled successfully!")
    # Show the first 200 chars of the raw AAMVA for visual inspection
    print(f"\n  Raw AAMVA (first 200 chars):\n  {repr(result.raw_aamva[:200])}")
except Exception as ex:
    print(f"  [FAIL] Compile failed: {ex}")
    raise
