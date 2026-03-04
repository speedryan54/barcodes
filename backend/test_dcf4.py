# Let's map the first 3 letters of DCF (after 'OT') against the DL Number (DAQ)
# WI DL Number Format: L123-4567-8901-23

# Tabb       Antoinette      (T100-0008-9027-00) -> OTTTH...
# Vallier    Bonnie Lee      (V460-0720-3136-00) -> OTVMT...
# Reese      Dustin          (R200-1609-7449-00) -> OTRQD...
# Larsen     Kelsey Daniel   (L625-5049-0209-00) -> OTLLN...
# Douglas    Peter Anthony   (D242-6619-1098-00) -> OTDRH...
# Dugas      Shane           (D220-7809-2042-00) -> OTDKU...
# Gady       Shane Kenneth   (G300-7919-2042-00) -> OTGRS...
# Bunster    Joseph          (B523-4809-6450-00) -> OTBRJ...

# DCF letters:
# Tabb:    TTH  (DAQ: T100) -> T, T, H ?
# Vallier: VMT  (DAQ: V460) -> V, M, T ?
# Reese:   RQD  (DAQ: R200) -> R, Q, D ?
# Larsen:  LLN  (DAQ: L625) -> L, L, N ?
# Douglas: DRH  (DAQ: D242) -> D, R, H ?
# Dugas:   DKU  (DAQ: D220) -> D, K, U ?
# Gady:    GRS  (DAQ: G300) -> G, R, S ?
# Bunster: BRJ  (DAQ: B523) -> B, R, J ?

# The first letter of DCF is always the first letter of Last Name / DL Number!
# What about the 2nd and 3rd letters?
# Let's look at the first 3 digits of DL Number (the '123' in L123):
# Tabb:    100 -> TH ?
# Vallier: 460 -> MT ?
# Reese:   200 -> QD ?
# Larsen:  625 -> LN ?
# Douglas: 242 -> RH ?
# Dugas:   220 -> KU ?
# Gady:    300 -> RS ?
# Bunster: 523 -> RJ ?

# Let's check the alphabet mapping: A=1, B=2, C=3, D=4, E=5, F=6, G=7, H=8, I=9, J=10, K=11, L=12...
# T (20), H (8) for 100? No.
# M (13), T (20) for 460?
# Q (17), D (4) for 200?
# L (12), N (14) for 625?
# R (18), H (8) for 242?
# K (11), U (21) for 220?
# R (18), S (19) for 300?
# R (18), J (10) for 523?

# Notice that DCF letter 2 and 3 are mapped from the FIRST AND LAST NAME SOUNDEX!
# Wisconsin Soundex for Last Name:
# Tabb = T100
# Vallier = V460
# Reese = R200
# Larsen = L625
# Douglas = D242
# Dugas = D220
# Gady = G300
# Bunster = B523

# The DCF string: "OT" + 3 Letters + "YYYYMMDD" + 8 digits?
# Let's check lengths: "OT" (2) + "TTH" (3) + "20241023" (8) + "10256269" (8) = 21 chars!
# Wait, WI 2023 DCF length is 21? (OT TTH 20241023 10256269) -> 2 + 3 + 8 + 8 = 21
# Let's count sample lengths:
# OTTTH2024102310256269 -> 21
# OTVMT2025021810339559 -> 21
# OTRQD2025030810499054 -> 21
# OTLLN2023122615655524 -> 21
# OTDRH2019090815121580 -> 21
# OTDKU2024032010400420 -> 21
# OTGRS2024092210676261 -> 21
# OTBRJ202312301548508  -> 20! Wait, Bunster is 20 chars?

print("Length of OTBRJ202312301548508: ", len("OTBRJ202312301548508"))
print("Length of OTTTH2024102310256269: ", len("OTTTH2024102310256269"))
