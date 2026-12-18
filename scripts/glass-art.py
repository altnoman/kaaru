#!/usr/bin/env python3
"""
Kaaru's page illustrations in the glass style: the generator behind
components/glass-art-shapes.ts, which components/glass-art.tsx draws.

Ported from the glass-style skill's glass.py (same rpoly corners, same layer
kinds, same layer order) and extended with Kaaru's objects. Each object is
based on a real physical thing, reduced to two or three chunky silhouettes.

A drawing is a list of layers (kind, path). Kinds:
  dark   a dark shape behind the glass
  ring   a dark shape behind the glass that must not blur into it (a frame)
  seen   a dark shape that only shows through the glass, blurred
  glass  frosted glass, in front of every dark, ring and seen shape
  front  a dark shape in front of the glass
  label  a small glass mark on a front shape
  piece  one glass part that can move (the 404 and error pictures): drawn
         last, at a pose offset, with the dark blurred through it

Every path is drawn with fill-rule evenodd, so a second subpath cuts a hole
(the padlock's shackle, the key's bow, the socket in the puzzle sheet).

Usage
  python3 scripts/glass-art.py write          regenerate components/glass-art-shapes.ts
  python3 scripts/glass-art.py check          exit 1 if the TS module differs from this file
  python3 scripts/glass-art.py sheet OUT.svg  every object, light and dark, on one square sheet
  python3 scripts/glass-art.py svg NAME OUT.svg [light|dark]

Canvas: 0 0 24 24 for an object, 0 0 48 24 for a wide one. The height is the
icons' own grid, so the rim (0.75 inner, a 1.5 stroke clipped to the glass)
and the blur (stdDeviation 2) apply unchanged.
"""
import json
import math
import os
import sys

ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
OUT_TS = os.path.join(ROOT, "components", "glass-art-shapes.ts")

# ---------------------------------------------------------------- geometry


def f(n):
    s = f"{n:.3f}"
    return "0.000" if s == "-0.000" else s


def rpoly(P, r):
    """A closed polygon with soft corners (glass.py's rpoly). r is one corner
    size, or a list with one per point. Each corner is cut back by r along
    both edges (never more than 45% of an edge) and replaced by one cubic
    whose handles reach 72% of the way to the sharp corner."""
    n = len(P)
    rs = r if isinstance(r, (list, tuple)) else [r] * n

    def unit(a, b):
        dx, dy = b[0] - a[0], b[1] - a[1]
        length = math.hypot(dx, dy)
        return (dx / length, dy / length), length

    corners = []
    for i in range(n):
        A, V, B = P[i - 1], P[i], P[(i + 1) % n]
        u1, l1 = unit(V, A)
        u2, l2 = unit(V, B)
        rr = min(rs[i], l1 * 0.45, l2 * 0.45)
        p1 = (V[0] + u1[0] * rr, V[1] + u1[1] * rr)
        p2 = (V[0] + u2[0] * rr, V[1] + u2[1] * rr)
        k = 0.72
        c1 = (p1[0] + (V[0] - p1[0]) * k, p1[1] + (V[1] - p1[1]) * k)
        c2 = (p2[0] + (V[0] - p2[0]) * k, p2[1] + (V[1] - p2[1]) * k)
        corners.append((p1, c1, c2, p2))
    d = f"M{f(corners[0][3][0])} {f(corners[0][3][1])}"
    for i in range(1, n + 1):
        p1, c1, c2, p2 = corners[i % n]
        d += f" L{f(p1[0])} {f(p1[1])} C{f(c1[0])} {f(c1[1])} {f(c2[0])} {f(c2[1])} {f(p2[0])} {f(p2[1])}"
    return d + "Z"


def smooth(P):
    """A closed Catmull-Rom curve through the points (round things only)."""
    n = len(P)
    d = f"M{f(P[0][0])} {f(P[0][1])}"
    for i in range(n):
        p0, p1, p2, p3 = P[i - 1], P[i], P[(i + 1) % n], P[(i + 2) % n]
        c1 = (p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6)
        c2 = (p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6)
        d += f" C{f(c1[0])} {f(c1[1])} {f(c2[0])} {f(c2[1])} {f(p2[0])} {f(p2[1])}"
    return d + "Z"


def ellipse(cx, cy, rx, ry, n=36, a0=0.0):
    return [(cx + rx * math.cos(a0 + 2 * math.pi * k / n), cy + ry * math.sin(a0 + 2 * math.pi * k / n)) for k in range(n)]


def oval(cx, cy, rx, ry):
    return smooth(ellipse(cx, cy, rx, ry))


def rect(x0, y0, x1, y1):
    return [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]


def rot(P, c, deg):
    a = math.radians(deg)
    ca, sa = math.cos(a), math.sin(a)
    return [(c[0] + (x - c[0]) * ca - (y - c[1]) * sa, c[1] + (x - c[0]) * sa + (y - c[1]) * ca) for x, y in P]


def arc(cx, cy, r, a0, a1, n):
    """Points along a circle from angle a0 to a1 (degrees, y down), ends included."""
    return [(cx + r * math.cos(math.radians(a0 + (a1 - a0) * k / n)), cy + r * math.sin(math.radians(a0 + (a1 - a0) * k / n))) for k in range(n + 1)]


def jigsaw(cx, cy, s, knobs, grow=0.0):
    """A puzzle piece: a square of side s centred on (cx, cy), with a round knob
    on each side named in knobs ("top", "right", "bottom", "left"). grow pads
    every edge outward, for a socket a little larger than its piece.
    Returns (points, radii) for rpoly: soft square corners, a small round where
    each knob's neck meets the edge, and the knob itself sampled finely."""
    h = s / 2 + grow
    kr = s * 0.2 + grow  # knob radius
    out = s * 0.13  # how far the knob's centre sits past the edge
    neck = 62  # half-angle (from the outward normal) where the knob leaves the edge
    corner = s * 0.2
    pts, rads = [], []
    sides = [  # (corner the side starts at, outward normal angle, name)
        ((cx - h, cy - h), -90, "top"),
        ((cx + h, cy - h), 0, "right"),
        ((cx + h, cy + h), 90, "bottom"),
        ((cx - h, cy + h), 180, "left"),
    ]
    for start, normal, name in sides:
        pts.append(start)
        rads.append(corner)
        if name in knobs:
            nx, ny = math.cos(math.radians(normal)), math.sin(math.radians(normal))
            mx, my = cx + nx * h, cy + ny * h  # midpoint of this edge
            kx, ky = mx + nx * out, my + ny * out
            # the knob's circle meets the edge where its distance to the edge is `out`
            half = math.degrees(math.acos(-out / kr))  # angle from the normal to the edge crossing
            sweep = arc(kx, ky, kr, normal - half, normal + half, 16)
            for i, p in enumerate(sweep):
                pts.append(p)
                rads.append(0.45 if i in (0, len(sweep) - 1) else 0.0)
    return pts, rads


def holed(outer, *holes):
    """One path, the holes cut out (all paths are drawn evenodd)."""
    return outer + "".join(holes)


# ---------------------------------------------------------------- the objects
# Each returns (width, layers, poses). poses only for objects with a piece.


def shelf():
    """Nothing found. A row of books on a shelf with one taken out: the book
    beside the gap has leaned over into it, the way a real one does. A dark
    book standing on the left, a glass book pivoting on its bottom-left corner
    across the empty slot to rest on it, and a dark book in front on the
    right with a glass band on its spine. All stand on y 21.5."""
    a = rect(11.5, 2.5, 19, 21.5)
    b = rot(rect(25, 5.5, 31.5, 21.5), (25, 21.5), -27)
    c = rect(30, 6.5, 37, 21.5)
    return 48, [
        ("dark", rpoly(a, 2.2)),
        ("glass", rpoly(b, 2.0)),
        ("front", rpoly(c, 2.2)),
        ("label", rpoly(rect(31.4, 9.4, 35.6, 12), 0.9)),
    ], None


def photo():
    """Image search. A paint swatch card standing behind a photo print: the two
    things the search reads from an image (its color, and what it shows).
    Dark swatch card tilted one way, the glass print tilted the other, and a
    dark mountain in the print as its one detail."""
    card = rot(rect(10.5, 1.5, 19.5, 17), (15, 9.25), 9)
    prt = rot(rect(3, 6, 17.5, 21.5), (10.25, 13.75), -7)
    hill = rot([(5.6, 18.4), (9.4, 12.4), (11.6, 15.2), (12.8, 13.8), (15.4, 18.4)], (10.25, 13.75), -7)
    return 24, [
        ("dark", rpoly(card, 2.4)),
        ("glass", rpoly(prt, 2.4)),
        ("front", rpoly(hill, [0.6, 1.0, 0.5, 0.8, 0.6])),
    ], None


def folder():
    """Saved, empty. A paper file folder lying open with nothing in it: the dark
    back with its tab, and the glass front flap leaning forward."""
    back = [(2.5, 4), (9, 4), (11.2, 6.4), (21.5, 6.4), (21.5, 18.5), (2.5, 18.5)]
    front = [(4.6, 10), (23, 10), (20.6, 21.5), (1.4, 21.5)]
    return 24, [
        ("dark", rpoly(back, [2.2, 1.6, 1.4, 2.2, 2.2, 2.2])),
        ("glass", rpoly(front, 2.2)),
    ], None


# The puzzle sheet shared by the 404 and the error: a dark backing board, a
# glass sheet in front of it with a piece-shaped socket cut through, so the
# board shows sharp in the socket, and the one glass piece that fits it.
SOCKET = (12, 10.6, 7.4, ("top", "left"))


def puzzle():
    cx, cy, s, knobs = SOCKET
    board = rpoly(rect(4, 5, 22, 21.5), 2.8)
    hole_pts, hole_r = jigsaw(cx, cy, s, knobs, grow=0.35)
    sheet = holed(rpoly(rect(1.5, 1.5, 19.5, 17.5), 2.8), rpoly(hole_pts[::-1], hole_r[::-1]))
    pp, pr = jigsaw(cx, cy, s, knobs)
    return [("dark", board), ("glass", sheet), ("piece", rpoly(pp, pr))]


def missing():
    """404. A jigsaw puzzle with its piece missing: the socket in the glass
    sheet is empty, and the dark board shows through it. The best match flies
    the piece in."""
    return 24, puzzle(), {
        "origin": SOCKET[:2],
        "rest": "away",
        "poses": {"away": [0, 7, 0, 0], "near": [0, 3.6, 0, 1], "home": [0, 0, 0, 1]},
    }


def broken():
    """Error. The same puzzle with its piece slipped out of the socket: it lies
    tilted below and to the right, half on the board. Try again seats it."""
    return 24, puzzle(), {
        "origin": SOCKET[:2],
        "rest": "out",
        "poses": {"out": [6.6, 8.2, 16, 1], "near": [3.3, 4.1, 8, 1], "home": [0, 0, 0, 1]},
    }


def key():
    """Sign in. A door key: the dark bow with its ring hole, the glass blade
    with its teeth crossing over it, turned 45 degrees."""
    c = (12, 12)
    bow = holed(oval(7.2, 12, 5.4, 5.4), oval(5.4, 12, 1.5, 1.5))
    blade = [(9.6, 9.9), (22, 9.9), (22, 14.1), (20.2, 14.1), (20.2, 16.6), (17.4, 16.6), (17.4, 14.1),
             (15.6, 14.1), (15.6, 16.0), (13.0, 16.0), (13.0, 14.1), (9.6, 14.1)]
    bow_r = smooth(rot(ellipse(7.2, 12, 5.4, 5.4), c, -45)) + smooth(rot(ellipse(5.4, 12, 1.5, 1.5), c, -45))
    return 24, [
        ("dark", bow_r),
        ("glass", rpoly(rot(blade, c, -45), [1.4, 1.4, 1.4, 0.6, 0.8, 0.8, 0.6, 0.6, 0.8, 0.8, 0.6, 1.0])),
    ], None


def fingerprint():
    """Fingerprint. A fingertip pressed on a glass sensor, the print it leaves
    as the glass: four chunky whorl ridges over the dark finger, which shows
    blurred under each ridge and sharp between them."""
    finger = rpoly(rect(2.5, 8, 14, 25.5), 5.5)
    rings = [oval(13.2, 11.8, 8.4 - 1.2 * i, 10.2 - 1.2 * i) for i in range(8)]
    return 24, [
        ("dark", finger),
        ("glass", "".join(rings)),
    ], None


def face():
    """Face scan. A face in front of a phone's camera window: the dark camera
    window behind, the glass face in front of it, and its eyes and smile."""
    window = rpoly(rect(9.5, 1.5, 22.5, 15.5), 3.2)
    head = oval(10.5, 13, 7.6, 8.8)
    return 24, [
        ("dark", window),
        ("glass", head),
        ("front", oval(7.8, 11.6, 1.2, 1.5)),
        ("front", oval(13.2, 11.6, 1.2, 1.5)),
        ("front", rpoly([(7.4, 16), (13.6, 16), (12.4, 18.2), (8.6, 18.2)], [0.8, 0.8, 1.0, 1.0])),
    ], None


def phone():
    """Authenticator app. A phone with its code card: the dark handset behind,
    a glass card sticking out of its screen, and the code's three dots on it."""
    body = rpoly(rect(3.5, 1.5, 14.5, 22.5), 3.0)
    card = rpoly(rect(8.5, 8, 22, 16.5), 2.6)
    dots = [oval(12.4 + 3.2 * i, 12.25, 1.05, 1.05) for i in range(3)]
    return 24, [("dark", body), ("glass", card)] + [("front", d) for d in dots], None


def bell():
    """Notifications. A service bell on a counter: the dark base, the glass
    dome sitting on it, and the dark plunger on top."""
    base = rpoly(rect(2, 17, 22, 21.5), 1.8)
    dome = [(3.8, 19)] + arc(12, 19, 8.2, 180, 360, 18)[1:-1] + [(20.2, 19)]
    rads = [1.2] + [0.0] * (len(dome) - 2) + [1.2]
    knob = rpoly(rect(10.6, 4.4, 13.4, 9.6), 1.0)
    return 24, [
        ("dark", base),
        ("glass", rpoly(dome, rads)),
        ("front", knob),
        ("front", oval(12, 4.4, 2.2, 1.4)),
    ], None


def speaker():
    """Sounds. A loudspeaker seen from the side: the dark magnet at the back and
    the glass cone flaring out in front of it."""
    magnet = rpoly(rect(2.5, 7.5, 10.5, 16.5), 2.4)
    cone = [(7.5, 9.2), (19.5, 2.5), (21.5, 2.5), (21.5, 21.5), (19.5, 21.5), (7.5, 14.8)]
    return 24, [
        ("dark", magnet),
        ("glass", rpoly(cone, [1.4, 1.4, 1.2, 1.2, 1.4, 1.4])),
    ], None


def notebook():
    """Activity log. A hardcover notebook with an elastic band: the dark back
    cover, the glass block of pages in front, and the dark band across."""
    back = rpoly(rect(5, 1.5, 19, 20.5), 2.6)
    pages = rpoly(rect(2.5, 4.5, 16.5, 22.5), 2.4)
    band = rpoly(rect(12.6, 0.8, 14.6, 23.2), 0.9)
    return 24, [("dark", back), ("glass", pages), ("front", band)], None


def person():
    """Profile. A sculpted bust: dark shoulders, and the glass head in front of
    them, so the shoulders show blurred through its lower part."""
    cx = 12
    body = [(cx - 9, 22.5), (cx - 8.4, 17.4), (cx - 5, 13.6), (cx, 12.8), (cx + 5, 13.6), (cx + 8.4, 17.4), (cx + 9, 22.5)]
    return 24, [
        ("dark", rpoly(body, 2.6)),
        ("glass", oval(cx, 8.6, 5.4, 6.0)),
    ], None


def lock():
    """Private. A padlock: the dark shackle behind, the glass body in front,
    and the dark keyhole on it."""
    shackle = holed(
        rpoly([(5.5, 14), (5.5, 7.5), (7.5, 3.3), (12, 1.5), (16.5, 3.3), (18.5, 7.5), (18.5, 14)], [0.8, 3.4, 2.4, 3.4, 2.4, 3.4, 0.8]),
        rpoly([(15.6, 14), (15.6, 7.8), (14.6, 5.4), (12, 4.4), (9.4, 5.4), (8.4, 7.8), (8.4, 14)], [0.4, 2.0, 1.4, 2.0, 1.4, 2.0, 0.4]),
    )
    body = rpoly(rect(3, 10, 21, 22.5), 3.0)
    hole = rpoly([(10.9, 15.2), (13.1, 15.2), (13.6, 19), (10.4, 19)], 0.7)
    return 24, [("dark", shackle), ("glass", body), ("front", hole), ("front", oval(12, 15.2, 1.7, 1.7))], None


def globe():
    """Public. A desk globe: the dark meridian arc and stand behind, the glass
    sphere in front, and the land showing through the glass, blurred."""
    cx, cy = 11, 10.4
    outer = arc(cx, cy, 10.4, -70, 120, 24)
    inner = arc(cx, cy, 8.8, 120, -70, 24)
    ends = [0.7] + [0.0] * (len(outer) - 2) + [0.7]
    meridian = rpoly(outer + inner, ends + ends)
    stand = rpoly([(cx - 1.4, 17.5), (cx + 1.4, 17.5), (cx + 1.4, 19.6), (cx + 6, 20.2), (cx + 6.5, 22.8), (cx - 6.5, 22.8), (cx - 6, 20.2), (cx - 1.4, 19.6)],
                  [0.4, 0.4, 1.0, 1.0, 1.2, 1.2, 1.0, 1.0])
    land = smooth([(3.6, 6.2), (8.6, 3.0), (12.6, 5.0), (11.4, 9.0), (13.2, 13.2), (9.6, 17.8), (6.4, 14.0), (3.0, 11.0)])
    return 24, [
        ("ring", meridian),
        ("dark", stand),
        ("seen", land),
        ("glass", oval(cx, cy, 7.6, 7.6)),
    ], None


def mail():
    """Email. An envelope with the letter in it: the dark letter card behind,
    and the glass envelope pocket in front, its top dipping in a V."""
    letter = rpoly(rect(5.5, 2, 18.5, 15), 2.0)
    pocket = [(2, 8.5), (12, 14.2), (22, 8.5), (22, 21.5), (2, 21.5)]
    return 24, [
        ("dark", letter),
        ("glass", rpoly(pocket, [2.0, 2.4, 2.0, 2.4, 2.4])),
    ], None


OBJECTS = {
    "shelf": shelf, "photo": photo, "folder": folder, "missing": missing, "broken": broken,
    "key": key, "fingerprint": fingerprint, "face": face, "phone": phone, "bell": bell,
    "speaker": speaker, "notebook": notebook, "person": person, "lock": lock, "globe": globe, "mail": mail,
}

KINDS = ("dark", "ring", "seen", "glass", "front", "label", "piece")


def data():
    out = {}
    for name, fn in OBJECTS.items():
        w, layers, poses = fn()
        o = {"w": w}
        for kind in KINDS:
            ds = [d for k, d in layers if k == kind]
            if kind == "piece":
                if ds:
                    o["piece"] = {"d": ds[0], **poses}
            elif ds:
                o[kind] = ds
        out[name] = o
    return out


# ---------------------------------------------------------------- the TS module


def ts():
    body = json.dumps(data(), indent=2)
    return (
        "// Generated by scripts/glass-art.py. Don't edit by hand: change the generator, then run\n"
        "// `python3 scripts/glass-art.py write` (and `check` to confirm the two agree).\n\n"
        "export type GlassPose = readonly [dx: number, dy: number, deg: number, shown: number]\n\n"
        "export type GlassShape = {\n"
        "  /** Canvas width: 24 for an object, 48 for a wide one. The height is always 24. */\n"
        "  w: number\n"
        "  dark?: readonly string[]\n"
        "  ring?: readonly string[]\n"
        "  seen?: readonly string[]\n"
        "  glass?: readonly string[]\n"
        "  front?: readonly string[]\n"
        "  label?: readonly string[]\n"
        "  /** The one glass part that moves, drawn in its seated place, with its poses as offsets. */\n"
        "  piece?: { d: string; origin: readonly number[]; rest: string; poses: Readonly<Record<string, GlassPose>> }\n"
        "}\n\n"
        f"export const GLASS_SHAPES = {body} as const satisfies Record<string, GlassShape>\n\n"
        "export type GlassName = keyof typeof GLASS_SHAPES\n"
    )


# ---------------------------------------------------------------- preview SVG
# The same layer order and recipe as <GlassArt>. LIGHT is the skill's recipe;
# DARK is Kaaru's set for a black canvas (the same tokens globals.css sets).

LIGHT = {"d0": "#575757", "d1": "#151515", "g0": "#E3E3E5", "g1": "#BBBBC0", "go": 0.6, "rim": 1, "label": "#3a3a3a", "bg": "#ffffff"}
DARK = {"d0": "#5c5c5c", "d1": "#2a2a2a", "g0": "#a6a6aa", "g1": "#707075", "go": 0.6, "rim": 0.55, "label": "#2c2c2c", "bg": "#000000"}


def svg_art(o, uid, pal, x=0, y=0, h=96, pose=None):
    w = o["w"]
    g = lambda k: o.get(k, [])
    p = lambda d, fill: f'<path d="{d}" fill="{fill}" fill-rule="evenodd"/>'
    dark = f"url(#{uid}d)"
    W = w + 20
    defs = (
        f'<linearGradient id="{uid}d" x1="0" y1="0" x2="0" y2="1"><stop stop-color="{pal["d0"]}"/><stop offset="1" stop-color="{pal["d1"]}"/></linearGradient>'
        f'<linearGradient id="{uid}g" x1="0" y1="0" x2="0" y2="1"><stop stop-color="{pal["g0"]}" stop-opacity="{pal["go"]}"/><stop offset="1" stop-color="{pal["g1"]}" stop-opacity="{pal["go"]}"/></linearGradient>'
        f'<linearGradient id="{uid}r" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fff" stop-opacity="{pal["rim"]}"/><stop offset=".58" stop-color="#fff" stop-opacity="0"/></linearGradient>'
        f'<filter id="{uid}b" filterUnits="userSpaceOnUse" x="-10" y="-10" width="{W}" height="44"><feGaussianBlur stdDeviation="2"/></filter>'
        f'<mask id="{uid}m" maskUnits="userSpaceOnUse" x="-10" y="-10" width="{W}" height="44"><rect x="-10" y="-10" width="{W}" height="44" fill="#fff"/>'
        + "".join(p(d, "#000") for d in g("glass"))
        + f'</mask><clipPath id="{uid}c">'
        + "".join(f'<path d="{d}" clip-rule="evenodd"/>' for d in g("glass"))
        + "</clipPath>"
    )
    body = f'<g mask="url(#{uid}m)">' + "".join(p(d, dark) for d in g("dark") + g("ring")) + "</g>"
    if g("glass"):
        body += f'<g clip-path="url(#{uid}c)"><g filter="url(#{uid}b)">' + "".join(p(d, dark) for d in g("dark") + g("seen")) + "</g>"
        body += "".join(p(d, f"url(#{uid}g)") + f'<path d="{d}" fill="none" stroke="url(#{uid}r)" stroke-width="1.5"/>' for d in g("glass"))
        body += "</g>"
    body += "".join(p(d, dark) for d in g("front"))
    body += "".join(p(d, pal["label"]) + p(d, f"url(#{uid}g)") for d in g("label"))
    pc = o.get("piece")
    if pc:
        dx, dy, deg, shown = pc["poses"][pose or pc["rest"]]
        if shown:
            ox, oy = pc["origin"]
            t = f"translate({dx} {dy}) rotate({deg} {ox} {oy})"
            inv = f"rotate({-deg} {ox} {oy}) translate({-dx} {-dy})"
            defs += f'<clipPath id="{uid}pc"><path d="{pc["d"]}"/></clipPath>'
            body += (
                f'<g transform="{t}"><g clip-path="url(#{uid}pc)"><rect x="-10" y="-10" width="{W}" height="44" fill="{pal["bg"]}"/>'
                f'<g transform="{inv}"><g filter="url(#{uid}b)">' + "".join(p(d, dark) for d in g("dark")) + "</g></g>"
                + p(pc["d"], f"url(#{uid}g)") + f'<path d="{pc["d"]}" fill="none" stroke="url(#{uid}r)" stroke-width="1.5"/></g></g>'
            )
    return f'<svg x="{x}" y="{y}" width="{h * w / 24}" height="{h}" viewBox="0 0 {w} 24" overflow="visible"><defs>{defs}</defs>{body}</svg>'


def sheet(out):
    d = data()
    names = list(d)
    extra = [("missing", "near"), ("missing", "home"), ("broken", "near"), ("broken", "home")]
    cells = [(n, None) for n in names] + extra
    cols, cw, ch, art = 5, 236, 128, 84
    rows = math.ceil(len(cells) / cols)
    size = max(cols * cw + 16, 2 * rows * ch + 40)
    parts = [f'<rect width="{size}" height="{size}" fill="#ffffff"/>', f'<rect y="{rows * ch + 20}" width="{size}" height="{size}" fill="#000000"/>']
    for half, pal, tile in ((0, LIGHT, "#f1f1f0"), (1, DARK, "#171717")):
        for i, (n, pose) in enumerate(cells):
            cx, cy = 8 + (i % cols) * cw, 8 + (i // cols) * ch + half * (rows * ch + 20)
            parts.append(f'<rect x="{cx}" y="{cy}" width="{cw - 12}" height="{ch - 10}" rx="12" fill="{tile}"/>')
            o = d[n]
            aw = art * o["w"] / 24
            parts.append(svg_art(o, f"a{half}{i}", pal, cx + (cw - 12 - aw) / 2, cy + 8, art, pose))
            label = n + (f" · {pose}" if pose else "")
            color = "#6a6964" if half == 0 else "#949494"
            parts.append(f'<text x="{cx + 10}" y="{cy + ch - 16}" font-family="-apple-system, Helvetica" font-size="11" fill="{color}">{label}</text>')
    open(out, "w").write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {size} {size}" width="{size * 2}" height="{size * 2}">' + "".join(parts) + "</svg>")


if __name__ == "__main__":
    cmd = sys.argv[1] if len(sys.argv) > 1 else "check"
    if cmd == "write":
        open(OUT_TS, "w").write(ts())
        print("wrote", os.path.relpath(OUT_TS, ROOT))
    elif cmd == "sheet":
        sheet(sys.argv[2])
    elif cmd == "svg":
        pal = DARK if len(sys.argv) > 4 and sys.argv[4] == "dark" else LIGHT
        open(sys.argv[3], "w").write(svg_art(data()[sys.argv[2]], "c", pal).replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" ', 1))
    else:
        same = os.path.exists(OUT_TS) and open(OUT_TS).read() == ts()
        print("components/glass-art-shapes.ts matches scripts/glass-art.py" if same else "components/glass-art-shapes.ts differs from scripts/glass-art.py: run `python3 scripts/glass-art.py write`")
        sys.exit(0 if same else 1)
