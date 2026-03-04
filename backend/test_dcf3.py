# Wisconsin DL encoding uses a specific Soundex variant
# Format: LFFF-FFYM-MDD[S]-KK (where LFFF is coded from last name, FFF from first/mid)
# Let's map Last name to Soundex-like letters. Actually, the DCF is 3 letters.
# Let's look at the Wisconsin DL Number algorithm:
# Last Name: Soundex(L) -> Letter + 3 digits
# First Name: Coded to 3 digits
# Middle Name: Added to First name code
# DOB + Gender: MMDDYY encoded
# 
# Wait, look at the DL numbers (DAQ) in the XMLs:
# T100-0008-9027-00 (Tabb Antoinette, 1989-01-27)
# V460-0720-3136-00 (Vallier Bonnie Lee, 2003-04-16)
# R200-1609-7449-00 (Reese Dustin, 1997-12-09)
# L625-5049-0209-00 (Larsen Kelsey Daniel, 1990-06-09 F)
# D242-6619-1098-00 (Douglas Peter Anthony, 1991-03-18 M)
# D220-7809-2042-00 (Dugas Shane, 1992-02-02 M)
# G300-7919-2042-00 (Gady Shane Kenneth, 1992-02-02)
# B523-4809-6450-00 (Bunster Joseph, 1996-12-10)

# That's the DL number (DAQ), but DCF is completely different:
# TTH, VMT, RQD, LLN, DRH, DKU, GRS, BRJ

# Let's try to map the letters of the names directly to the DCF letters:
# Tabb Antoinette -> TTH. T=Tabb[0], T=An[T]oinette, H=?
# Vallier Bonnie Lee -> VMT. V=Vallier[0], M=?, T=?
# Reese Dustin -> RQD. R=Reese[0]
# Larsen Kelsey Daniel -> LLN. L=Larsen[0]
# Douglas Peter Anthony -> DRH
# Dugas Shane -> DKU
# Gady Shane Kenneth -> GRS
# Bunster Joseph -> BRJ 

# Look at Tabb Antoinette: TTH
# Vallier Bonnie Lee: VMT
# Reese Dustin: RQD
# Larsen Kelsey Daniel: LLN
# Douglas Peter Anthony: DRH
# Dugas Shane: DKU
# Gady Shane Kenneth: GRS
# Bunster Joseph: BRJ
