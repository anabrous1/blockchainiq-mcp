#!/usr/bin/env python3
"""Story data for news-image-20261206 v3 (repo C) - "THE WIRE".

Fact set: ../news-image-20261206-gate/FACTS-20261206-full.md - the SAME
48 printed stories as v2 (14 ANCHORED / 34 WIRE), the SAME headlines,
subs and figures, character for character. v3 changes presentation
only (richer lead scene, higher small-type legibility floor); it does
not add, drop or reword a single fact.
"""

# The title tally of the lead story, drawn INSIDE the lead cell's
# scene (champion's plaque) as well as in its sub - FACTS A1: Norris
# 423 points, Verstappen 421, a 2-point margin over 58 laps.
LEAD_TALLY = "423-421"

# Scene brief per drawn cell (what the pictogram must show; the lead
# cell carries the v3 champion-moment treatment - see main.py).
CELL_SCENES = {
    1: "champion moment: papaya F1 car, helmeted driver, laurel-framed "
       "tally plaque 423-421, checkered flag, fireworks",
    2: "Gaza City residential tower, one floor struck, rescue lights",
    3: "championship trophy cup (Big Ten)",
    4: "pennant over a checkered finish strip (SEC)",
    5: "Kaniv dam, stepped piers, closed crest road, spillway",
    6: "St Nicholas tree standing beside a strike burst",
    7: "Gambia marble drum poured onto a holed counting board",
    8: "shark fin, snapped surfboard on a closed beach",
    9: "Al Faisaliah pyramid, drones bursting under interceptors",
    10: "locked-out phone beside a tally of barred accounts",
    11: "F2 car with snapped front wing at the turn-1 post",
    12: "stoppage-time clock, two late goals",
}

# 12 drawn cells: (n, headline L1, headline L2, sub, pictogram key).
# All 12 are ANCHORED to 6 Dec 2026 - the winner band (11-13 pictured).
# Headlines/subs verbatim from FACTS-20261206-full.md (A1-A12).
CELLS = [
    (1, "NORRIS IS WORLD", "CHAMPION BY 2 PTS",
     "423-421 PTS · VER WINS RACE · NOR 3RD · 58 LAPS", "race"),
    (2, "ISRAEL KILLS HAMAS", "CHIEF NAFEZ SABIH",
     "4 KILLED, SHIFA SAYS · 9 WOUNDED", "tower"),
    (3, "INDIANA 31-21 UCLA", "BACK-TO-BACK TITLES",
     "HOOVER 2 TD · BEEBE 88 YDS · RICHARD 93 YDS", "cup"),
    (4, "GEORGIA 34-17 TEXAS", "LAST SEC TITLE EVER",
     "3RD STRAIGHT TITLE · NO. 1 CFP SEED", "flag"),
    (5, "RUSSIA HITS", "KANIV DAM",
     "25 MISSILES · 123 DRONES · 12 KILLED", "dam"),
    (6, "ZAPORIZHZHIA", "STRIKES WOUND 24",
     "4 CHILDREN AMONG 24 WOUNDED", "tree"),
    (7, "GAMBIA COUNT:", "BARROW LEADS",
     "49.90% · 164,694 VOTES · 64.15% COUNTED", "marbles"),
    (8, "SHARK KILLS SURFER", "PHILLIP DAVIES, 22",
     "2.8-3.2M WHITE SHARK · 30KM OF BEACH SHUT", "shark"),
    (9, "SAUDI GUNS DOWN", "HOUTHI DRONES",
     "OVER RIYADH AT DAWN · NO TOLL GIVEN", "drones"),
    (10, "META BARS", "1,536,000 TEEN ACCOUNTS",
     "BAN YEAR ONE · 1M+ INSTAGRAM · 477K FACEBOOK", "phone"),
    (11, "DUNNE IS F2", "CHAMPION AT YAS",
     "223-220 LEAD · RIVAL OUT LAP 1 · AGE 21", "wreck"),
    (12, "SYDNEY FC 2-2", "VICTORY AT THE DEATH",
     "2-0 DOWN · GOALS AT 90+1 AND 90+4", "clock"),
]

# Timeline rows: (prefix, story n, name) - hour printed only where verified.
TIMELINE = [
    ("DEC 2", 15, "GAIA DR4"), ("DEC 2", 25, "MARSH 105"),
    ("DEC 3", 16, "BARGNY BOAT"), ("DEC 3", 17, "LIMA TOMBS"),
    ("DEC 4", 22, "PARDONS"), ("DEC 4", 23, "BROOKLYN CHEF"),
    ("DEC 4", 39, "CRYPTO CODES"), ("DEC 4", 40, "SPACE TEST"),
    ("DEC 4", 42, "TRUMP TOKEN"), ("DEC 4 07:22", 48, "PAPUA"),
    ("DEC 4 13:30", 43, "US JOBS"), ("DEC 4 18:11", 47, "BITCOIN"),
    ("DEC 4 19:22", 44, "KYIV"), ("DEC 4", 45, "NVIDIA"),
    ("DEC 4", 46, "TUNISIA BOAT"),
    ("DEC 5 05:07", 32, "FUJIAN"), ("DEC 5 12:30", 28, "CHELSEA"),
    ("DEC 5 19:17", 27, "HASAN"), ("DEC 5", 18, "TREE STRIKE"),
    ("DEC 5", 19, "CHANNEL"), ("DEC 5", 20, "EL NINO"),
    ("DEC 5", 21, "HORMUZ"), ("DEC 5", 24, "TOKYO JUDO"),
    ("DEC 5", 26, "SNOOKER SEMIS"), ("DEC 5", 29, "PLAYOFFS"),
    ("DEC 5", 30, "MI6 DOHA"), ("DEC 5", 31, "REKO DIQ"),
    ("DEC 5", 33, "PLATEAU"), ("DEC 5", 34, "KYIV SAT"),
    ("DEC 5", 35, "BOLSONARO"), ("DEC 5", 36, "UFC"),
    ("DEC 5", 37, "ACC TITLE"), ("DEC 5", 38, "NBA CUP"),
    ("DEC 5", 41, "BALTIC SHIP"),
    ("DEC 6 02:00", 13, "PHOENIX"), ("DEC 6 04:30", 3, "INDIANA"),
    ("DEC 6 06:08", 10, "META BAN"), ("DEC 6", 1, "NORRIS"),
    ("DEC 6", 2, "GAZA STRIKE"), ("DEC 6", 4, "GEORGIA"),
    ("DEC 6", 5, "KANIV DAM"), ("DEC 6", 6, "ZAPORIZHZHIA"),
    ("DEC 6", 7, "GAMBIA COUNT"), ("DEC 6", 8, "SHARK"),
    ("DEC 6", 9, "RIYADH DRONES"), ("DEC 6", 11, "DUNNE F2"),
    ("DEC 6", 12, "SYDNEY FC"), ("DEC 6", 14, "DOHA FORUM"),
]

INDEX = [
    "MIDDLE EAST - 01 NORRIS · 02 GAZA · 09 RIYADH · 11 DUNNE · 14 DOHA · 21 HORMUZ · 30 MI6",
    "UKRAINE - 05 KANIV · 06 ZAPORIZHZHIA · 18 TREE · 34 KYIV SAT · 44 KYIV",
    "UNITED STATES - 03 INDIANA · 04 GEORGIA · 23 BROOKLYN · 27 HASAN · 36 UFC · 37 ACC · 38 NBA · 43 JOBS",
    "EUROPE - 19 CHANNEL · 26 SNOOKER · 28 CHELSEA · 29 PLAYOFFS · 41 BALTIC",
    "AFRICA - 07 GAMBIA · 16 BARGNY · 33 PLATEAU · 46 TUNISIA",
    "OCEANIA - 08 SHARK · 10 META BAN · 12 SYDNEY FC · 13 PHOENIX · 25 MARSH 105",
    "ASIA - 24 TOKYO JUDO · 31 REKO DIQ · 32 FUJIAN · 48 PAPUA",
    "LATIN AMERICA - 17 LIMA · 20 EL NINO · 35 BOLSONARO",
    "GLOBAL - 15 GAIA · 22 PARDONS · 39 CRYPTO · 40 ADMIRAL · 42 TOKEN · 45 NVIDIA · 47 BITCOIN",
]

SOURCES = ("01 RED BULL · 02 REUTERS · 03 NBC · 04 THESCORE · "
           "05 GUARDIAN · 06 UNITED24 · 07 ALKAMBA · 08 REUTERS · "
           "09 SPA · 10 REUTERS · 11 RACINGNEWS365 · 12 AAP · 13 AAP · "
           "14 QNA · 15 ESA · 16 BBC · 17 EURONEWS · 18 GUARDIAN · "
           "19 PA · 20 AFP · 21 UKMTO · 22 AP · 23 CNN · 24 IJF · "
           "25 ESPNCRICINFO · 26 BBC · 27 AP · 28 CFC · 29 UEFA · "
           "30 AP · 31 AP · 32 REUTERS · 33 REUTERS · 34 AP · "
           "35 REUTERS · 36 UFC · 37 WIKIPEDIA · 38 AP · 39 VERGE · "
           "40 REUTERS · 41 REUTERS · 42 REUTERS · 43 BLS · 44 REUTERS · "
           "45 SEC · 46 REUTERS · 47 BEINCRYPTO · 48 REUTERS")

# Locator pins: (story n, lon, lat, label dx, label dy). Schematic map.
PINS = [
    (1, 54.4, 24.5, 8, -14),      # Abu Dhabi GP
    (11, 54.4, 24.5, 8, 8),       # Abu Dhabi F2 (label below pin)
    (2, 34.3, 31.4, -36, 8),      # Gaza City
    (3, -86.2, 39.8, -36, -14),   # Indianapolis
    (4, -84.4, 33.8, 8, 8),       # Atlanta
    (5, 31.5, 49.7, 8, -14),      # Kaniv, Ukraine
    (6, 35.2, 47.8, -36, -14),    # Zaporizhzhia
    (7, -16.6, 13.5, 8, 8),       # Banjul, Gambia
    (8, 150.1, -36.2, -36, -14),  # Narooma, Australia
    (9, 46.7, 24.6, -36, -14),    # Riyadh
    (10, 151.2, -33.9, -36, 8),   # Sydney (Meta report)
    (12, 151.2, -33.9, 8, -14),   # Sydney FC (label above pin)
]

# World map as row spans: 18 rows x 96 cols, col = (lon+180)/3.75,
# row = (75-lat)/7.22. Each span (row, [(c0, c1), ...]) is land.
MAP_SPANS = [
    (0, [(8, 16), (30, 34), (58, 88)]),
    (1, [(6, 28), (30, 33), (50, 54), (56, 90)]),
    (2, [(6, 28), (31, 32), (50, 53), (55, 90)]),
    (3, [(12, 26), (46, 56), (57, 88)]),
    (4, [(10, 26), (46, 56), (58, 66), (68, 82), (86, 88)]),
    (5, [(10, 24), (46, 56), (57, 64), (66, 80), (86, 87)]),
    (6, [(10, 24), (46, 58), (59, 63), (64, 72), (74, 80)]),
    (7, [(18, 22), (46, 58), (60, 62), (67, 71), (75, 80)]),
    (8, [(20, 23), (46, 52), (54, 60), (68, 70), (75, 81), (78, 84)]),
    (9, [(24, 28), (46, 54), (55, 59), (76, 86)]),
    (10, [(24, 29), (48, 56), (78, 88)]),
    (11, [(25, 30), (49, 57), (80, 90)]),
    (12, [(26, 30), (49, 56), (59, 60), (84, 91)]),
    (13, [(27, 30), (50, 55), (59, 59), (85, 91)]),
    (14, [(27, 29), (50, 54), (86, 90), (93, 94)]),
    (15, [(27, 29), (87, 89), (93, 93)]),
    (16, [(27, 28), (93, 94)]),
    (17, [(27, 28)]),
]


def check_facts():
    """Integrity gate over this data module: the printed package must
    stay exactly the v2 fact set - 48 stories on the timeline, each
    exactly once; 12 drawn cells = ANCHORED stories 01-12; a scene
    brief for every drawn cell; 12 locator pins."""
    assert sorted(n for (_, n, _) in TIMELINE) == list(range(1, 49)), \
        "timeline must cover stories 01-48 exactly once"
    assert sorted(n for (n, _, _, _, _) in CELLS) == list(range(1, 13)), \
        "drawn cells must be ANCHORED stories 01-12"
    assert sorted(CELL_SCENES) == list(range(1, 13)), \
        "every drawn cell needs a scene brief"
    assert len(PINS) == 12, "locator must carry the 12 drawn stories"
    assert len(INDEX) == 9, "index must carry 9 region lines"
    return True
