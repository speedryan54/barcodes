from engine.compute_tx import compute_fields
import json

user_data = {
    'DCS': 'Doe',
    'DAC': 'John',
    'DAD': 'Daniel',
    'DAG': '609 E Clare St',
    'DAI': 'Beeville',
    'DAK': '781024321',
    'DCA': 'C',
    'DBC': '1',
    'DAY': 'BRO',
    'DAZ': 'BRO',
    'DCL': 'U',
    'DAU': '69',
    'DAW': '169',
    'DBB': '01151970',
    'DBD': '08262021',
    'DBA': '01152028',
    'DAQ': '24253231',
    'ZTA': 'N'
}

with open('configs/TX.json', 'r') as f:
    config = json.load(f)

result = compute_fields(user_data, config)
print(f"TRUNCATION: DDE={result['DDE']}, DDF={result['DDF']}, DDG={result['DDG']}")
print(f"DCF Generated: {result['DCF']} (len: {len(result['DCF'])})")
print(f"DCK Generated: {result['DCK']} (len: {len(result['DCK'])})")
print(f"Weight (DAW): {result['DAW']}")
print(f"Hair (DAZ): {result['DAZ']}")
print(f"Race (DCL): {result['DCL']}")
print(f"Donor (ZTA): {result['A']}")
