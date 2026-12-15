# Uso: python3 tools/luces-navidad.py assets/images/navidad
# Genera luces-base.svg (cable y bombillos apagados) y luces-brillo-a.svg / luces-brillo-b.svg
# (cada mitad de los bombillos prendida, con su resplandor). La web usa los .webp del mismo nombre:
# el marco 4:5 ya armado (400x500 a 2x, con un borde de 34 px), sacado de estos SVG
# con el navegador, porque el Safari del iPhone no pintaba el SVG como border-image.
# Genera las guirnaldas de luces (estilo de la guía: cable negro ondulado y bombillos
# rojo, verde, azul y amarillo con socket y brillo) como marco para border-image.
# Dos versiones: en "a" brillan rojo y azul, en "b" verde y amarillo; al alternarlas, titilan.
import math, sys
OUT = sys.argv[1]
S, C, M = 312, 52, 208          # tamaño, esquina (slice) y tramo del medio que se repite
W0, A = 20, 5                   # altura del cable y amplitud de la onda
COL = {'r':('#ff5a5f','#e8202b','#8a1f24'), 'g':('#6cf06a','#22b532','#1f5a25'),
       'b':('#6fa3ff','#2463e6','#203a73'), 'y':('#ffe27a','#f5b81c','#7a6223')}
EDGE = [('r','a'),('g','b'),('b','a'),('y','b')]   # bombillos de cada tramo: color y grupo
CORNER = ('y','a')
def wire_y(x): return W0 + A*math.sin(2*math.pi*(x - C)/104)
def bulb(x, y, ang, col, mode, gid):
    # mode: 'base' = socket y bombillo APAGADO (vidrio oscuro); 'a' / 'b' = el mismo bombillo
    # PRENDIDO con su resplandor, solo para los de ese grupo. La web alterna 'a' y 'b' encima
    # de la base: se prende una mitad mientras la otra se apaga, como luces de verdad.
    g = f'<g transform="translate({x:.1f} {y:.1f}) rotate({ang:.1f})">'
    if mode == 'base':
        g += '<rect x="-3" y="-1" width="6" height="6" rx="1.2" fill="#141414"/>'
        g += f'<circle cy="13" r="8" fill="url(#{col}D)"/>'
        g += '<ellipse cx="-2.6" cy="10" rx="2" ry="1.4" fill="#fff" opacity="0.35"/>'
    elif mode == gid:
        g += f'<circle cy="13" r="13" fill="url(#{col}H)"/>'  # r 13: cabe en su franja sin cortarse
        g += f'<circle cy="13" r="8" fill="url(#{col}L)"/>'
        g += '<ellipse cx="-2.6" cy="10" rx="2.2" ry="1.6" fill="#fff" opacity="0.9"/>'
    return g + '</g>'
def strip(mode):
    # tramo de arriba: esquina izquierda + medio; las otras 3 orillas son el mismo dibujo rotado
    pts = [f'M{C},{W0}'] + [f'L{x:.1f},{wire_y(x):.2f}' for x in range(C, C+M+1, 2)]
    wire = f'<path d="{" ".join(pts)}" fill="none" stroke="#111" stroke-width="2.2" stroke-linecap="round"/>'
    wire += f'<path d="M{C},{W0} Q{W0},{W0} {W0},{C}" fill="none" stroke="#111" stroke-width="2.2"/>'
    out = wire if mode == 'base' else ''
    for k, (col, grp) in enumerate(EDGE):
        x = C + 26 + 52*k
        y = wire_y(x)
        out += bulb(x, y, (-1)**k * 10, col, mode, grp)
    col, grp = CORNER
    out += bulb(29.5, 29.5, -45, col, mode, grp)
    return out
def defs():
    d = ''
    for c, (hi, mid, dull) in COL.items():
        d += f'<radialGradient id="{c}L" cx="0.38" cy="0.32" r="0.75"><stop offset="0" stop-color="#fff"/><stop offset="0.25" stop-color="{hi}"/><stop offset="1" stop-color="{mid}"/></radialGradient>'
        d += f'<radialGradient id="{c}D" cx="0.38" cy="0.32" r="0.75"><stop offset="0" stop-color="{mid}"/><stop offset="1" stop-color="{dull}"/></radialGradient>'
        d += f'<radialGradient id="{c}H"><stop offset="0.35" stop-color="{hi}" stop-opacity="0.95"/><stop offset="0.65" stop-color="{mid}" stop-opacity="0.5"/><stop offset="1" stop-color="{mid}" stop-opacity="0"/></radialGradient>'
        d += f'<radialGradient id="{c}C"><stop offset="0" stop-color="#fff"/><stop offset="0.6" stop-color="{hi}" stop-opacity="0.8"/><stop offset="1" stop-color="{hi}" stop-opacity="0"/></radialGradient>'
    return f'<defs>{d}</defs>'
for grp in ('base', 'a', 'b'):
    s = strip(grp)
    body = ''.join(f'<g transform="rotate({r} {S/2} {S/2})">{s}</g>' for r in (0, 90, 180, 270))
    svg = f'<svg xmlns="http://www.w3.org/2000/svg" width="{S}" height="{S}" viewBox="0 0 {S} {S}">{defs()}{body}</svg>'
    open(f'{OUT}/luces-{grp if grp == "base" else "brillo-" + grp}.svg', 'w').write(svg)
    print(grp, len(svg))
