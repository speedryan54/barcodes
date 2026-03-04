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

# WI DCF string letters logic:
# They don't match the initials.
# Look at the DL Number (DAQ) which is based on Soundex:
# Tabb    T100 -> TTH
# Vallier V460 -> VMT
# Reese   R200 -> RQD
# Larsen  L625 -> LLN
# Douglas D242 -> DRH
# Dugas   D220 -> DKU
# Gady    G300 -> GRS
# Bunster B523 -> BRJ

# Let's map 0-9 to letters?
# Soundex digits -> letters mapping?
# T (100) -> T (T) H
# V (460) -> M (4?) T (6?)
# R (200) -> Q (2?) D (0?)
# L (625) -> L (6?) N (2?)
# D (242) -> R (2?) H (4?)
# D (220) -> K (2?) U (2?)
# G (300) -> R (3?) S (0?)
# B (523) -> R (5?) J (2?)

# Notice that D242 -> DRH, D220 -> DKU. 2 -> R or K?
# R200 -> RQD. 2 -> Q?
# This means the letters are NOT a direct mapping of the Soundex digits.

# What if it's the 1st, 2nd, and 3rd CONSONANTS of the last name?
# Tabb: T, b, b -> TTH? No
# Vallier: V, l, l -> VMT? No
# Reese: R, s -> RQD? No

# What if it's from the FIRST name?
# Antoinette -> N, T?
# Bonnie -> N, N?
# Dustin -> S, T?
# Kelsey -> L, S?
# Peter -> T, R?
# Shane -> H, N?
# Joseph -> S, P?
print('It is an encrypted or hashed value. For the assignment, generating 3 random uppercase letters IF we cannot map it, OR just using First[0]+Last[0]+Random if no middle exists. Let us inspect the actual XML DCF element.')
