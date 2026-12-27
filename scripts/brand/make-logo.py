"""
Wisdawn's logo, drawn from one place: a platinum ribbon W on a deep royal tile (a richer version of the Start
button's violet-to-blue), with indigo depth and a soft shadow. Where the logo is alive (the in-app emblem from 36 px,
and the start screen), a small gold light circles the W all the time, passing in front of it and behind it, its
orbit slowly tilting so it roams. Static icons (app icon, favicon) carry no light.

  python3 scripts/brand/make-logo.py

Writes src/app/icon.svg, the install icons in public/icons (maskable full-bleed), src/app/apple-icon.png,
src/app/favicon.ico, and the artwork inside src/components/art/brand.tsx (ART) and
src/components/brand/glass-logo.tsx (MARK). Needs rsvg-convert and ImageMagick's convert.
The film's living logo (src/components/intro/grand-intro.tsx, AssemblingLogo) uses the same colours; keep it in step.
"""
import re, subprocess, os

W = "M144 182 L202 336 L256 230 L310 336 L368 182"
ST = 'fill="none" stroke-width="60" stroke-linecap="round" stroke-linejoin="round"'
# The palette (also used by AssemblingLogo).
TILE = ("#4b25d9", "#2f2bb4", "#173aa6")          # violet, royal, blue (the Start button's hues, deeper)
LITE = ("#ffffff", "#eef1ff", "#d3dbff")          # falling strokes, catching the light
DEEP = ("#dfe4ff", "#b7c2fb", "#97a3f0")          # rising strokes, in shade
DEPTH = ("#0d0940", "#17106a", "#231a92")         # back to front
GOLD = ("#fff3c4", "#ffc93f", "#e9940f")
# The light's orbit round the W: an ellipse, tilted, centred on the W.
ORB_CX, ORB_CY, ORB_RX, ORB_RY, ORB_TILT, ORB_SECONDS = 256, 268, 198, 62, -12, 7


def depth():
    return "".join(f'<path d="{W}" {ST} stroke="{DEPTH[0] if k > 9 else DEPTH[1] if k > 4 else DEPTH[2]}" transform="translate(0 {k * 1.6:.1f})"/>' for k in range(14, 0, -1))


def w_defs(i):
    return (f'<linearGradient id="{i}lite" x1="0" y1="150" x2="0" y2="372" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="{LITE[0]}"/><stop offset="0.6" stop-color="{LITE[1]}"/><stop offset="1" stop-color="{LITE[2]}"/></linearGradient>'
            f'<linearGradient id="{i}deep" x1="0" y1="180" x2="0" y2="372" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="{DEEP[0]}"/><stop offset="0.6" stop-color="{DEEP[1]}"/><stop offset="1" stop-color="{DEEP[2]}"/></linearGradient>'
            f'<radialGradient id="{i}gold"><stop offset="0" stop-color="{GOLD[0]}"/><stop offset="0.55" stop-color="{GOLD[1]}"/><stop offset="1" stop-color="{GOLD[2]}"/></radialGradient>'
            f'<radialGradient id="{i}gglow"><stop offset="0" stop-color="#ffd25e" stop-opacity="0.6"/><stop offset="1" stop-color="#ffd25e" stop-opacity="0"/></radialGradient>')


def w_strokes(i):
    return (f'<path d="M202 336 L256 230" {ST} stroke="url(#{i}deep)"/><path d="M310 336 L368 182" {ST} stroke="url(#{i}deep)"/>'
            f'<path class="wl-face" d="M144 182 L202 336" {ST} stroke="url(#{i}lite)"/><path d="M256 230 L310 336" {ST} stroke="url(#{i}lite)"/>')


def orbit(i, front):
    """The gold light and its fading trail on their orbit (SVG animation). Drawn twice, each clipped to one half of the
    orbit: the far half behind the W, the near half in front of it, so the light passes behind the W at the top and in
    front at the bottom without ever being drawn twice."""
    a, b = ORB_RX, ORB_RY
    path = f"M{ORB_CX + a} {ORB_CY} A{a} {b} 0 1 1 {ORB_CX - a} {ORB_CY} A{a} {b} 0 1 1 {ORB_CX + a} {ORB_CY}Z"
    dots = ""
    for k in range(6, -1, -1):  # trail first, the light last (on top)
        r = 17 if k == 0 else 11 - k
        op = 1 if k == 0 else 0.5 - k * 0.06
        glow = f'<circle r="42" fill="url(#{i}gglow)"/>' if k == 0 else ""
        dots += (f'<g opacity="{op:.2f}">{glow}<circle r="{r}" fill="url(#{i}gold)"/>'
                 f'<animateMotion dur="{ORB_SECONDS}s" repeatCount="indefinite" begin="-{k * 0.07:.2f}s" path="{path}"/></g>')
    side = "near" if front else "far"
    clip = f' clip-path="url(#{i}{side})"'
    wander = f'<animateTransform attributeName="transform" type="rotate" values="{ORB_TILT} {ORB_CX} {ORB_CY};{ORB_TILT + 18} {ORB_CX} {ORB_CY};{ORB_TILT - 6} {ORB_CX} {ORB_CY};{ORB_TILT} {ORB_CX} {ORB_CY}" dur="29s" repeatCount="indefinite"/>'
    y = ORB_CY if front else ORB_CY - 400
    half = f'<clipPath id="{i}{side}"><rect x="-200" y="{y}" width="912" height="400"/></clipPath>'
    return f'<g class="wl-orbit" transform="rotate({ORB_TILT} {ORB_CX} {ORB_CY})">{half}{wander}<g{clip}>{dots}</g></g>'


def art(i="", bleed=False, live=False):
    clip = '<rect x="0" y="0" width="512" height="512"/>' if bleed else '<rect x="16" y="16" width="480" height="480" rx="112"/>'
    mark = (f'<ellipse cx="256" cy="392" rx="122" ry="15" fill="#05031f" opacity="0.55" filter="url(#{i}soft)"/>'
            f'{orbit(i, False) if live else ""}'
            f'<g class="wl-lift"><g class="wl-w" transform="translate(0 -6)">{depth()}{w_strokes(i)}'
            f'<rect class="wl-shine" x="-120" y="140" width="70" height="240" fill="url(#{i}shine)" clip-path="url(#{i}wclip)"/></g></g>'
            f'{orbit(i, True) if live else ""}')
    if bleed:
        mark = f'<g transform="translate(56.32 56.32) scale(0.78)">{mark}</g>'
    rim = '' if bleed else f'<rect x="17.5" y="17.5" width="477" height="477" rx="110.5" fill="none" stroke="url(#{i}rim)" stroke-width="3"/>'
    defs = (f'<defs><linearGradient id="{i}bg" x1="-47" y1="81" x2="559" y2="431" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="{TILE[0]}"/><stop offset="0.48" stop-color="{TILE[1]}"/><stop offset="1" stop-color="{TILE[2]}"/></linearGradient>'
            f'<radialGradient id="{i}glow" cx="256" cy="150" r="300" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#9d8cff" stop-opacity="0.55"/><stop offset="0.55" stop-color="#6f63ff" stop-opacity="0.12"/><stop offset="1" stop-color="#6f63ff" stop-opacity="0"/></radialGradient>'
            f'<linearGradient id="{i}shade" x1="0" y1="260" x2="0" y2="512" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#0a0738" stop-opacity="0"/><stop offset="1" stop-color="#0a0738" stop-opacity="0.45"/></linearGradient>'
            f'{w_defs(i)}'
            f'<linearGradient id="{i}rim" x1="0" y1="16" x2="0" y2="496" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#ffffff" stop-opacity="0.55"/><stop offset="1" stop-color="#9fb0ff" stop-opacity="0.25"/></linearGradient>'
            f'<linearGradient id="{i}shine" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="0.5" stop-color="#fff" stop-opacity="0.6"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>'
            f'<filter id="{i}soft" x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur stdDeviation="10"/></filter>'
            f'<clipPath id="{i}clip">{clip}</clipPath><clipPath id="{i}wclip"><path d="{W}" {ST} stroke="#000"/></clipPath></defs>')
    return (defs + f'<g clip-path="url(#{i}clip)"><rect width="512" height="512" fill="url(#{i}bg)"/><rect width="512" height="512" fill="url(#{i}glow)"/>'
            f'<rect width="512" height="512" fill="url(#{i}shade)"/>{mark}</g>{rim}')


def svg(**k):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">{art(**k)}</svg>\n'


def png(src, size, out):
    subprocess.run(["rsvg-convert", "-w", str(size), "-h", str(size), src, "-o", out], check=True)


def put(path, name, value):
    s = open(path).read()
    s2, n = re.subn(rf"const {name} = `[^`]*`;", lambda _: f"const {name} = `{value}`;", s, count=1)
    assert n == 1, (path, name)
    open(path, "w").write(s2)


if __name__ == "__main__":
    open("src/app/icon.svg", "w").write(svg())
    tmp = "public/icons/.full.svg"
    open(tmp, "w").write(svg(bleed=True))
    png("src/app/icon.svg", 192, "public/icons/icon-192.png")
    png("src/app/icon.svg", 512, "public/icons/icon-512.png")
    png(tmp, 512, "public/icons/maskable-512.png")
    png(tmp, 180, "src/app/apple-icon.png")
    for z in (16, 32, 48):
        png("src/app/icon.svg", z, f"/tmp/wisdawn-fav{z}.png")
    subprocess.run(["convert", "/tmp/wisdawn-fav16.png", "/tmp/wisdawn-fav32.png", "/tmp/wisdawn-fav48.png", "src/app/favicon.ico"], check=True)
    os.remove(tmp)
    put("src/components/art/brand.tsx", "ART", art("__ID__", live=True))
    # The glass logo bends the mark alone (the W and its depth) inside its own tile.
    put("src/components/brand/glass-logo.tsx", "MARK", f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="104 136 304 270"><defs>{w_defs("gl-")}</defs>{depth()}{w_strokes("gl-")}</svg>')
    print("Logo written.")
