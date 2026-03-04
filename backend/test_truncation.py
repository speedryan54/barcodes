from engine.compute import compute_fields
import json

# Using the Carl James Sweeney input
user_data = {
    'DCS': 'Sweeney',
    'DAC': 'Carl',
    'DAD': 'James',
    'DAG': '10741 Redwood Ln',
    'DAI': 'Germantown',
    'DAK': '530223971',
    'DCA': 'D',
    'DBC': '1',
    'DAY': 'BLK',
    'DAU': '69',
    'DBB': '09101965',
    'DBD': '03262021',
    'DBA': '09102029',
    'DAQ': 'S500-1306-5330-00',
    'DCF': 'OTSBU2021032610465629',
    'DCK': '0130100208165009',
    'DCB': 'NONE',
    'DCD': 'NONE'
}

with open('configs/WI.json', 'r') as f:
    config = json.load(f)

result = compute_fields(user_data, config)

print(f"--- TRUNCATION FLAGS ---")
print(f"DDE (Last Name Truncated):  {result['DDE']} -> Expected: N")
print(f"DDF (First Name Truncated): {result['DDF']} -> Expected: N")
print(f"DDG (Mid Name Truncated):   {result['DDG']} -> Expected: N")
print(f"\n--- NAME FIELDS ---")
print(f"DCS: {result['DCS']} -> Expected: SWEENEY")
print(f"DAC: {result['DAC']} -> Expected: CARL")
print(f"DAD: {result['DAD']} -> Expected: JAMES")

long_name = 'A' * 45
user_data_long = user_data.copy()
user_data_long['DCS'] = long_name
result_long = compute_fields(user_data_long, config)

print(f"\n--- LONG NAME TRUNCATION TEST ---")
print(f"Input Length: {len(long_name)}")
print(f"Output Name (DCS) Length: {len(result_long['DCS'])}")
print(f"Truncation Flag (DDE): {result_long['DDE']} -> Expected: T")
