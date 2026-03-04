def get_initials(last, first, mid):
    last = last.upper().replace(' ', '')
    first = first.upper().replace(' ', '')
    mid = mid.upper().replace(' ', '') if mid else ''
    return (last, first, mid)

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
    l, f, m = get_initials(last, first, mid)
    print(f'{l:10} {f:12} {m:10} | Target: {target} | Initials: {l[0]}{f[0] if f else ""}{m[0] if m else ""}')
