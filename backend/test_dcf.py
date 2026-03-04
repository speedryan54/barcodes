def get_wi_dcf_letters(last, first, mid):
    last = last.upper().replace(' ', '')
    first = first.upper().replace(' ', '')
    mid = mid.upper().replace(' ', '') if mid else ''
    
    # Let's see if it's based on Last[0], First[0], Mid[0]
    out = last[0] if last else 'X'
    out += first[0] if first else 'X'
    out += mid[0] if mid else 'X'
    return out

tests = [
    ('Tabb', 'Antoinette', '', 'TTH'),
    ('Vallier', 'Bonnie', 'Lee', 'VMT'),
    ('Reese', 'Dustin', '', 'RQD'),
    ('Larsen', 'Kelsey', 'Daniel', 'LLN'),
    ('Douglas', 'Peter', 'Anthony', 'DRH'),
    ('Dugas', 'Shane', '', 'DKU'),
    ('Gady', 'Shane', 'Kenneth', 'GRS'),
    ('Bunster', 'Joseph', '', 'BRJ')
]
for last, first, mid, target in tests:
    print(f'{last:10} {first:10} {mid:10} | Target: {target} | Derived: ?')

