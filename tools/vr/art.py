"""Drawings for the G5 ELA VR pages (inline SVG, no lettering, aria-hidden by the template).
Add a new banner, chapter token or journal stamp here by name; week<W>.json picks it with banner / token.art.
Story Expedition: the VR path earns the novel's chapter token; Field Notes Day earns the field notes stamp."""
import random


def banner_river():
    """HBG wk18 (Ch. 3-4): a river at dusk in the Choctaw homeland. A long wooden pier over a stony
    shallow on the left, the old weeping willow's 'river room' on the right, small cabins on the far hill.
    No fire, no people: the page never redraws the hard scenes."""
    rng = random.Random(18)
    s = ['<svg viewBox="0 0 920 260" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="A river at dusk with a long wooden pier and a weeping willow">',
         '<defs><linearGradient id="sky18" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#22335F"/><stop offset=".5" stop-color="#7D6A9A"/><stop offset=".85" stop-color="#E7A77A"/><stop offset="1" stop-color="#F3CF95"/></linearGradient>',
         '<linearGradient id="riv18" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C99A86"/><stop offset=".35" stop-color="#6F86A3"/><stop offset="1" stop-color="#2F4A63"/></linearGradient>',
         '<radialGradient id="sun18" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#FFE7B0"/><stop offset="1" stop-color="#FFE7B0" stop-opacity="0"/></radialGradient></defs>',
         '<rect width="920" height="260" fill="url(#sky18)"/>',
         '<circle cx="470" cy="150" r="70" fill="url(#sun18)" opacity=".8"/><circle cx="470" cy="150" r="20" fill="#FFE2A6"/>',
         # far hills + cabins
         '<path d="M0 150 Q120 118 240 136 T480 128 T720 134 T920 124 V170 H0Z" fill="#4E5B7E"/>',
         '<path d="M0 162 Q160 140 330 152 T660 148 T920 150 V180 H0Z" fill="#3E5B4E"/>']
    for x in (300, 336, 372, 620, 652):
        s.append('<g transform="translate(%d 140)"><rect x="0" y="6" width="22" height="12" fill="#5B3A26"/><path d="M-3 7 L11 -2 L25 7Z" fill="#3A2416"/><rect x="8" y="10" width="5" height="8" fill="#2B1D12"/></g>' % x)
    # river
    s.append('<path d="M0 176 Q230 166 460 172 T920 170 V260 H0Z" fill="url(#riv18)"/>')
    s.append('<g class="b18-glint" fill="#FFE7B0" opacity=".7">' + ''.join('<rect x="%d" y="%d" width="%d" height="2" rx="1"/>' % (rng.randint(380, 560), rng.randint(180, 236), rng.randint(14, 40)) for _ in range(12)) + '</g>')
    # stony shallow under the pier
    s.append(''.join('<ellipse cx="%.0f" cy="%.0f" rx="%.1f" ry="%.1f" fill="%s"/>' % (rng.uniform(20, 330), rng.uniform(222, 256), rng.uniform(5, 12), rng.uniform(2.5, 5), rng.choice(['#7F8A93', '#98A2A8', '#6C747A', '#A9AFAF'])) for _ in range(46)))
    # the pier
    s.append('<path d="M0 196 L330 204 L330 212 L0 206Z" fill="#8A5F3E"/><path d="M0 196 L330 204" stroke="#B48A63" stroke-width="2"/>')
    for x in range(20, 330, 44):
        s.append('<rect x="%d" y="%d" width="7" height="%d" fill="#5B3A26"/>' % (x, 200 + x * 8 // 330, 34 - x // 40))
    # the willow (river room)
    s.append('<path d="M760 260 Q752 200 772 150 Q780 128 770 104" stroke="#4A3325" stroke-width="16" fill="none" stroke-linecap="round"/>')
    s.append('<g class="b18-sway">')
    s.append('<ellipse cx="772" cy="92" rx="120" ry="44" fill="#6E9B4E"/><ellipse cx="740" cy="80" rx="70" ry="30" fill="#8DB65E"/>')
    for i in range(34):
        x = 660 + i * 7 + rng.uniform(-2, 2)
        s.append('<path d="M%.1f %d Q%.1f %d %.1f %d" stroke="%s" stroke-width="2.4" fill="none" stroke-linecap="round"/>' % (x, 96, x + rng.uniform(-6, 6), 160, x + rng.uniform(-4, 4), 186 + rng.randint(-6, 14), rng.choice(['#9CC56A', '#B5D77A', '#7FAE52'])))
    s.append('</g>')
    # first star
    s.append('<g class="b18-star"><circle cx="150" cy="42" r="2.4" fill="#FFF6DC"/><circle cx="150" cy="42" r="9" fill="#FFF6DC" opacity=".18"/></g>')
    s.append('</svg>')
    css = ('.b18-sway{animation:b18sway 7s ease-in-out infinite;transform-origin:772px 110px}'
           '@keyframes b18sway{0%,100%{transform:rotate(0)}50%{transform:rotate(.8deg)}}'
           '.b18-glint{animation:b18gl 3.5s ease-in-out infinite}@keyframes b18gl{50%{opacity:.3;transform:translateX(6px)}}'
           '.b18-star{animation:b18tw 2.8s ease-in-out infinite}@keyframes b18tw{50%{opacity:.4}}')
    return ''.join(s), css


def token_stone(size=120, cls='keep'):
    """HBG chapter token: a gray river stone on a little paper tag, taped down."""
    return ('<svg class="%s" viewBox="0 0 120 120" width="%d" height="%d" aria-hidden="true">'
            '<rect x="12" y="12" width="96" height="96" rx="6" fill="#FFFBF1" stroke="#E5D3AE" stroke-width="2" transform="rotate(-4 60 60)"/>'
            '<ellipse cx="60" cy="66" rx="32" ry="22" fill="#7F8A93"/><ellipse cx="54" cy="60" rx="24" ry="14" fill="#98A2A8"/>'
            '<ellipse cx="48" cy="56" rx="9" ry="4" fill="#C9CFD2" opacity=".8"/><path d="M40 72 Q60 80 84 70" stroke="#6C747A" stroke-width="2" fill="none"/>'
            '<path d="M30 92 Q46 88 60 92 T90 92" stroke="#6F86A3" stroke-width="2.5" fill="none"/>'
            '<rect x="40" y="6" width="40" height="13" fill="#F2E3B8" opacity=".85" transform="rotate(-6 60 12)"/></svg>') % (cls, size, size)


def journal_stamp_stone():
    return token_stone(60, 'pcs')


def field_stamp(color='#1F3F7A'):
    """Field notes stamp: a round rubber-stamp print (willow over water), no lettering."""
    return ('<svg viewBox="0 0 120 120" aria-hidden="true"><g fill="none" stroke="%s" opacity=".9">'
            '<circle cx="60" cy="60" r="52" stroke-width="5"/><circle cx="60" cy="60" r="42" stroke-width="2" stroke-dasharray="3 4"/>'
            '<path d="M60 86 V50" stroke-width="5" stroke-linecap="round"/><path d="M60 50 Q42 46 34 66 M60 50 Q78 46 86 66 M60 56 Q48 58 44 76 M60 56 Q72 58 76 76" stroke-width="3" stroke-linecap="round"/>'
            '<path d="M28 90 Q44 84 60 90 T92 90" stroke-width="3.5"/></g></svg>') % color




# ── scene banners, weeks 19 on: one recipe per week, built from shared layers (no people, no fire, no weapons) ──
SKIES = {
 'dawn':   ('#3B4A78', '#B98FA8', '#F2C79A', '#FBE3B6'),
 'day':    ('#5E9BD3', '#8FC1E6', '#CFE6F2', '#EAF4F4'),
 'winter': ('#7D93B2', '#A9BAD0', '#D9E2EC', '#EEF2F6'),
 'night':  ('#0B1533', '#1B2A57', '#34467A', '#4E5F8E'),
 'dusk':   ('#2A2E5C', '#7A5C8E', '#E39A74', '#F6C98C'),
 'sea':    ('#4B8CC8', '#7DB3DE', '#BFDDF0', '#E6F2F7'),
 'gold':   ('#6FA6D6', '#A9CDE8', '#F1DDB0', '#F7E8C6'),
}


def _hills(rng, y, color, amp=14):
    pts = ' '.join('%d %d' % (x, y + rng.randint(-amp, amp)) for x in range(0, 1040, 80))
    return '<path d="M0 %d L%s L920 260 L0 260Z" fill="%s"/>' % (y, pts, color)


def _pine(x, y, h, c):
    return '<path d="M%d %d L%d %d L%d %d Z M%d %d L%d %d L%d %d Z" fill="%s"/><rect x="%d" y="%d" width="4" height="%d" fill="#4A3325"/>' % (
        x, y - h, x - h * .32, y - h * .35, x + h * .32, y - h * .35, x, y - h * .7, x - h * .42, y, x + h * .42, y, c, x - 2, y, h * .12)


def _bare(x, y, h, rng):
    s = '<path d="M%d %d L%d %d" stroke="#4A3B33" stroke-width="5" stroke-linecap="round"/>' % (x, y, x, y - h)
    for k in range(5):
        yy = y - h * (.35 + k * .13); d = rng.choice([-1, 1])
        s += '<path d="M%d %.0f Q%.0f %.0f %.0f %.0f" stroke="#4A3B33" stroke-width="2.5" fill="none" stroke-linecap="round"/>' % (x, yy, x + d * h * .2, yy - h * .1, x + d * h * .35, yy - h * .22)
    return s


def _wagon(x, y, sc=1.0, top='#F4EEDC'):
    return ('<g transform="translate(%d %d) scale(%.2f)"><rect x="0" y="0" width="70" height="16" rx="2" fill="#7A5232"/>'
            '<path d="M2 0 Q4 -34 18 -36 L52 -36 Q66 -34 68 0Z" fill="%s" stroke="#CFC4A6" stroke-width="2"/>'
            '<path d="M18 -36 V0 M35 -37 V0 M52 -36 V0" stroke="#D8CFB4" stroke-width="2"/>'
            '<circle cx="14" cy="20" r="11" fill="none" stroke="#4A3325" stroke-width="3"/><circle cx="56" cy="20" r="11" fill="none" stroke="#4A3325" stroke-width="3"/>'
            '<path d="M14 9 V31 M3 20 H25 M56 9 V31 M45 20 H67" stroke="#4A3325" stroke-width="1.5"/></g>') % (x, y, sc, top)


def _ship(x, y):
    return ('<g transform="translate(%d %d)"><path d="M0 0 L190 0 L172 30 L16 30Z" fill="#5A3A26"/><path d="M0 0 L190 0" stroke="#C99A5C" stroke-width="3"/>'
            '<rect x="60" y="-6" width="70" height="6" fill="#7A5232"/>'
            '<path d="M58 -6 V-120 M118 -6 V-132 M160 -6 V-96" stroke="#3B2A1E" stroke-width="4"/>'
            '<path d="M60 -116 Q86 -88 60 -60Z M120 -128 Q152 -96 120 -64Z M162 -92 Q186 -70 162 -48Z M60 -56 Q92 -36 60 -14Z M120 -60 Q156 -40 120 -14Z" fill="#F6EFDC" stroke="#D9CFB2" stroke-width="2"/>'
            '<path d="M150 -24 L196 -24" stroke="#3B2A1E" stroke-width="3"/><g class="bf-flag"><path d="M118 -132 l22 6 l-22 6z" fill="#B5476B"/></g></g>') % (x, y)


def banner_scene(key, seed, sky, layers):
    rng = random.Random(seed)
    a, b, c, d = SKIES[sky]
    s = ['<svg viewBox="0 0 920 260" xmlns="http://www.w3.org/2000/svg" role="img">',
         '<defs><linearGradient id="sk%s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="%s"/><stop offset=".45" stop-color="%s"/><stop offset=".8" stop-color="%s"/><stop offset="1" stop-color="%s"/></linearGradient></defs>' % (key, a, b, c, d),
         '<rect width="920" height="260" fill="url(#sk%s)"/>' % key]
    for L in layers:
        kind, o = L[0], (L[1] if len(L) > 1 else {})
        if kind == 'stars':
            s.append('<g class="bf-tw">' + ''.join('<circle cx="%d" cy="%d" r="%.1f" fill="#FFF6DC"/>' % (rng.randint(0, 920), rng.randint(6, 120), rng.uniform(.8, 2.2)) for _ in range(o.get('n', 60))) + '</g>')
        elif kind == 'moon':
            x, y, r, ph = o.get('x', 760), o.get('y', 56), o.get('r', 26), o.get('phase', 'full')
            if ph == 'quarter':
                s.append('<circle cx="%d" cy="%d" r="%d" fill="#FFF3C9" opacity=".12"/><path d="M%d %d A%d %d 0 0 1 %d %d Z" fill="#FFF3C9"/>' % (x, y, r * 1.8, x, y - r, r, r, x, y + r))
            else:
                s.append('<circle cx="%d" cy="%d" r="%d" fill="#FFF3C9" opacity=".18"/><circle cx="%d" cy="%d" r="%d" fill="#FFF3C9"/>' % (x, y, r * 2.2, x, y, r))
        elif kind == 'cloud':
            x, y, w = o.get('x', 640), o.get('y', 60), o.get('w', 140)
            s.append('<g class="bf-drift" fill="%s" opacity="%.2f"><ellipse cx="%d" cy="%d" rx="%d" ry="%d"/><ellipse cx="%d" cy="%d" rx="%d" ry="%d"/><ellipse cx="%d" cy="%d" rx="%d" ry="%d"/></g>' % (
                o.get('c', '#FFFFFF'), o.get('op', .85), x, y, w * .5, w * .16, x - w * .25, y + 6, w * .28, w * .14, x + w * .28, y + 8, w * .3, w * .13))
        elif kind == 'sun':
            x, y = o.get('x', 470), o.get('y', 150)
            s.append('<circle cx="%d" cy="%d" r="60" fill="#FFE7B0" opacity=".35"/><circle cx="%d" cy="%d" r="22" fill="#FFE2A6"/>' % (x, y, x, y))
        elif kind == 'mountains':
            y, col = o.get('y', 150), o.get('c', '#6E7FA3')
            pts, x = [], 0
            while x < 940:
                pts.append('%d %d' % (x, y + rng.randint(0, 20))); x += rng.randint(40, 70)
                pts.append('%d %d' % (x, y - rng.randint(40, 90))); x += rng.randint(40, 70)
            s.append('<path d="M0 260 L%s L920 260Z" fill="%s"/>' % (' L'.join(pts), col))
            if o.get('snow'): s.append('<path d="M0 260 L%s L920 260Z" fill="#FFFFFF" opacity=".0"/>' % ' L'.join(pts))
        elif kind == 'hills':
            s.append(_hills(rng, o.get('y', 160), o.get('c', '#3E5B4E'), o.get('amp', 14)))
        elif kind == 'river':
            y = o.get('y', 196)
            s.append('<path d="M0 %d Q230 %d 460 %d T920 %d V260 H0Z" fill="%s"/>' % (y, y - 10, y - 2, y - 4, o.get('c', '#4E6E8E')))
            s.append('<g class="bf-glint" fill="#FFF3D0" opacity=".6">' + ''.join('<rect x="%d" y="%d" width="%d" height="2" rx="1"/>' % (rng.randint(40, 880), rng.randint(y + 8, 252), rng.randint(14, 40)) for _ in range(12)) + '</g>')
        elif kind == 'sea':
            y = o.get('y', 180)
            s.append('<rect x="0" y="%d" width="920" height="%d" fill="%s"/>' % (y, 260 - y, o.get('c', '#2F6E9A')))
            s.append('<g class="bf-glint" stroke="#CFE8F5" stroke-width="2" fill="none" opacity=".7">' + ''.join('<path d="M%d %d q8 -5 16 0 t16 0"/>' % (rng.randint(0, 900), rng.randint(y + 8, 252)) for _ in range(26)) + '</g>')
        elif kind == 'ground':
            s.append('<rect x="0" y="%d" width="920" height="%d" fill="%s"/>' % (o.get('y', 220), 260 - o.get('y', 220), o.get('c', '#6B5A3E')))
        elif kind == 'pines':
            y0, y1 = o.get('y', 200), o.get('y1', o.get('y', 200))
            xs = o.get('xs') or [rng.randint(0, 920) for _ in range(o.get('n', 14))]
            for x in sorted(xs):
                s.append(_pine(x, rng.randint(y0, y1), rng.randint(o.get('h', 60) - 15, o.get('h', 60) + 15), o.get('c', '#2F4F3E')))
        elif kind == 'bare':
            for x in o.get('xs', []):
                s.append(_bare(x, o.get('y', 214), rng.randint(70, 110), rng))
        elif kind == 'snow':
            s.append('<path d="M0 %d Q230 %d 460 %d T920 %d V260 H0Z" fill="#F4F7FA"/>' % (o.get('y', 214), o.get('y', 214) - 8, o.get('y', 214) + 2, o.get('y', 214) - 4))
            if o.get('fall'): s.append('<g class="bf-snow" fill="#FFFFFF">' + ''.join('<circle cx="%d" cy="%d" r="%.1f"/>' % (rng.randint(0, 920), rng.randint(0, 210), rng.uniform(1, 2.6)) for _ in range(70)) + '</g>')
        elif kind == 'rain':
            s.append('<g class="bf-rain" stroke="#C8D6E6" stroke-width="1.6" opacity=".7">' + ''.join('<path d="M%d %d l-5 14"/>' % (rng.randint(0, 930), rng.randint(0, 230)) for _ in range(90)) + '</g>')
        elif kind == 'wagons':
            for x, y, sc in o.get('at', []): s.append(_wagon(x, y, sc))
        elif kind == 'ship':
            s.append(_ship(o.get('x', 520), o.get('y', 186)))
        elif kind == 'blankets':
            for x, y, col in o.get('at', []):
                s.append('<g transform="translate(%d %d)"><rect x="0" y="0" width="44" height="14" rx="4" fill="%s"/><path d="M4 4 H40 M4 9 H40" stroke="#FFFFFF" stroke-opacity=".35" stroke-width="1.5"/></g>' % (x, y, col))
        elif kind == 'pot':
            x, y = o.get('x', 460), o.get('y', 214)
            s.append('<g transform="translate(%d %d)"><path d="M-22 -18 H22 L18 4 Q0 12 -18 4Z" fill="#3A3A3A"/><rect x="-25" y="-22" width="50" height="6" rx="3" fill="#555"/>'
                     '<g class="bf-steam" stroke="#FFFFFF" stroke-width="2.5" fill="none" opacity=".7" stroke-linecap="round"><path d="M-8 -28 q-6 -10 0 -20 t0 -20"/><path d="M8 -30 q6 -10 0 -20 t0 -20"/></g></g>' % (x, y))
        elif kind == 'stones':
            s.append(''.join('<ellipse cx="%.0f" cy="%.0f" rx="%.1f" ry="%.1f" fill="%s"/>' % (rng.uniform(o.get('x0', 0), o.get('x1', 300)), rng.uniform(o.get('y0', 228), 256), rng.uniform(5, 11), rng.uniform(2.5, 5), rng.choice(['#7F8A93', '#98A2A8', '#6C747A', '#A9AFAF'])) for _ in range(o.get('n', 24))))
        elif kind == 'prints':
            x, y, n, dx = o.get('x', 120), o.get('y', 236), o.get('n', 9), o.get('dx', 46)
            for k in range(n):
                s.append('<ellipse cx="%d" cy="%d" rx="6" ry="9" fill="%s" transform="rotate(%d %d %d)"/>' % (x + k * dx, y + (8 if k % 2 else 0) - k * o.get('rise', 2), o.get('c', '#8E8270'), 80, x + k * dx, y + (8 if k % 2 else 0) - k * o.get('rise', 2)))
        elif kind == 'panther':
            x, y = o.get('x', 700), o.get('y', 120)
            s.append('<g transform="translate(%d %d)" fill="#151820"><path d="M4 12 Q12 -4 40 -2 Q60 -4 70 4 L72 -4 L76 2 L80 -3 L82 4 Q90 6 90 12 Q88 18 78 17 Q66 22 50 20 L50 32 L44 32 L42 21 L20 21 L18 32 L12 32 L12 20 Q-6 18 -16 8 Q-24 0 -30 8 Q-24 -6 -14 2 Q-6 10 4 12Z"/>'
                     '<circle cx="80" cy="9" r="1.6" fill="#E9D27A"/></g>' % (x, y))
        elif kind == 'limb':
            x, y, w = o.get('x', 560), o.get('y', 116), o.get('w', 240)
            s.append('<path d="M%d %d Q%d %d %d %d" stroke="#3A2B22" stroke-width="9" fill="none" stroke-linecap="round"/>' % (x, y + 40, x + w * .4, y, x + w, y + 6))
            s.append('<path d="M%d 260 Q%d %d %d %d" stroke="#3A2B22" stroke-width="20" fill="none"/>' % (x - 10, x - 20, y + 120, x, y + 40))
        elif kind == 'gold':
            s.append(''.join('<ellipse cx="%.0f" cy="%.0f" rx="%.1f" ry="%.1f" fill="%s"/>' % (rng.uniform(o.get('x0', 300), o.get('x1', 640)), rng.uniform(232, 252), rng.uniform(2, 5), rng.uniform(1.5, 3), rng.choice(['#E8B93A', '#F5D36B', '#C9952A'])) for _ in range(o.get('n', 18))))
        elif kind == 'tents':
            for x, y in o.get('at', []):
                s.append('<g transform="translate(%d %d)"><path d="M0 0 L26 -34 L52 0Z" fill="#E9DFC4" stroke="#BFB28E" stroke-width="2"/><path d="M26 -34 L22 0 L30 0Z" fill="#6B5A3E"/></g>' % (x, y))
        elif kind == 'pan':
            x, y = o.get('x', 470), o.get('y', 236)
            s.append('<g transform="translate(%d %d)"><ellipse cx="0" cy="0" rx="40" ry="11" fill="#5B5B5B"/><ellipse cx="0" cy="-3" rx="32" ry="7" fill="#7A7A7A"/>'
                     '<circle cx="-6" cy="-3" r="2.6" fill="#F5D36B"/><circle cx="6" cy="-2" r="1.8" fill="#E8B93A"/><circle cx="1" cy="-5" r="1.4" fill="#F5D36B"/></g>' % (x, y))
        elif kind == 'books':
            x, y = o.get('x', 300), o.get('y', 236)
            cols = ['#B5476B', '#1F6F78', '#C7922C', '#2F7A55', '#1F3F7A', '#8A5F3E', '#7D6A9A']
            s.append('<rect x="%d" y="%d" width="%d" height="8" fill="#6B4A33"/>' % (x - 20, y, len(cols) * 34 + 40))
            for k, col in enumerate(cols):
                h = 50 + (k * 13) % 26
                s.append('<rect x="%d" y="%d" width="28" height="%d" rx="2" fill="%s"/><rect x="%d" y="%d" width="28" height="4" fill="#FFFFFF" opacity=".35"/>' % (x + k * 34, y - h, h, col, x + k * 34, y - h + 10))
        elif kind == 'path':
            s.append('<path d="M%d 260 Q%d %d %d %d" stroke="%s" stroke-width="%d" fill="none" stroke-linecap="round" opacity=".9"/>' % (o.get('x0', 360), o.get('qx', 470), o.get('qy', 210), o.get('x1', 560), o.get('y1', 176), o.get('c', '#D8C7A0'), o.get('w', 40)))
        elif kind == 'compass':
            x, y, r = o.get('x', 700), o.get('y', 120), o.get('r', 56)
            s.append('<g transform="translate(%d %d)" class="bf-spin"><circle r="%d" fill="#FFFBF1" stroke="#C7922C" stroke-width="5"/><circle r="%d" fill="none" stroke="#E5D3AE" stroke-width="2" stroke-dasharray="3 4"/>'
                     '<path d="M0 %d L8 0 L0 %d L-8 0Z" fill="#B5476B"/><path d="M0 %d L8 0 L-8 0Z" fill="#1F3F7A"/><circle r="5" fill="#C7922C"/></g>' % (x, y, r, r - 9, -r + 12, r - 12, r - 12))
        elif kind == 'town':
            x0, y = o.get('x', 60), o.get('y', 214)
            cols = ['#B98B5E', '#9C6B45', '#C9A27A', '#8A5F3E', '#B07A52', '#A88464']
            for k in range(o.get('n', 6)):
                x = x0 + k * 132; h = 70 + (k * 23) % 34; c = cols[k % len(cols)]
                s.append('<rect x="%d" y="%d" width="112" height="%d" fill="%s"/><rect x="%d" y="%d" width="112" height="10" fill="#6B4A33"/>' % (x, y - h, h, c, x, y - h))
                s.append('<rect x="%d" y="%d" width="22" height="30" fill="#3A2618"/><rect x="%d" y="%d" width="18" height="16" fill="#FFE8B0"/><rect x="%d" y="%d" width="18" height="16" fill="#FFE8B0"/>' % (x + 45, y - 30, x + 12, y - h + 22, x + 82, y - h + 22))
                s.append('<rect x="%d" y="%d" width="112" height="6" fill="#5B3A26"/><rect x="%d" y="%d" width="4" height="26" fill="#5B3A26"/><rect x="%d" y="%d" width="4" height="26" fill="#5B3A26"/>' % (x, y - 32, x + 2, y - 30, x + 106, y - 30))
        elif kind == 'burro':
            x, y = o.get('x', 520), o.get('y', 206)
            s.append('<g transform="translate(%d %d)" fill="#7B6B5E"><ellipse cx="0" cy="0" rx="26" ry="13"/><rect x="-20" y="6" width="5" height="22"/><rect x="-8" y="8" width="5" height="20"/><rect x="8" y="8" width="5" height="20"/><rect x="18" y="6" width="5" height="22"/>'
                     '<path d="M20 -6 L34 -20 L44 -16 L40 -8 L28 2Z"/><path d="M34 -20 L33 -34 L37 -22Z M38 -19 L40 -33 L42 -20Z"/><path d="M-26 -2 Q-34 4 -32 14" stroke="#7B6B5E" stroke-width="3" fill="none"/>'
                     '<rect x="-14" y="-22" width="26" height="12" rx="3" fill="#C9A27A"/><rect x="-10" y="-30" width="18" height="8" rx="2" fill="#8A5F3E"/></g>' % (x, y))
        elif kind == 'claim':
            x, y, w, h = o.get('x', 380), o.get('y', 214), o.get('w', 200), o.get('h', 30)
            s.append('<path d="M%d %d L%d %d L%d %d L%d %d Z" fill="#8C6A44" opacity=".55"/>' % (x, y, x + w, y, x + w + 30, y + h, x - 30, y + h))
            s.append('<path d="M%d %d L%d %d L%d %d L%d %d Z" fill="none" stroke="#E9DFC4" stroke-width="2" stroke-dasharray="6 4"/>' % (x, y, x + w, y, x + w + 30, y + h, x - 30, y + h))
            for px, py in ((x, y), (x + w, y), (x + w + 30, y + h), (x - 30, y + h)):
                s.append('<rect x="%d" y="%d" width="5" height="26" fill="#4A3325"/>' % (px - 2, py - 24))
        elif kind == 'wheel':
            x, y, r = o.get('x', 640), o.get('y', 176), o.get('r', 46)
            s.append('<rect x="%d" y="%d" width="120" height="70" fill="#8A5F3E"/><path d="M%d %d L%d %d L%d %d Z" fill="#5B3A26"/>' % (x + 20, y - 60, x + 14, y - 60, x + 80, y - 96, x + 146, y - 60))
            s.append('<g class="bf-wheel" style="transform-origin:%dpx %dpx"><circle cx="%d" cy="%d" r="%d" fill="none" stroke="#5B3A26" stroke-width="7"/>' % (x, y, x, y, r) +
                     ''.join('<path d="M%d %d L%.0f %.0f" stroke="#5B3A26" stroke-width="4"/>' % (x, y, x + r * __import__('math').cos(a / 8 * 6.283), y + r * __import__('math').sin(a / 8 * 6.283)) for a in range(8)) + '</g>')
    s.append('</svg>')
    css = ('.bf-tw{animation:bftw 3s ease-in-out infinite}@keyframes bftw{50%{opacity:.55}}'
           '.bf-glint{animation:bfgl 3.5s ease-in-out infinite}@keyframes bfgl{50%{opacity:.3;transform:translateX(6px)}}'
           '.bf-drift{animation:bfdr 14s ease-in-out infinite}@keyframes bfdr{50%{transform:translateX(-26px)}}'
           '.bf-snow{animation:bfsn 9s linear infinite}@keyframes bfsn{from{transform:translateY(-12px)}to{transform:translateY(12px)}}'
           '.bf-rain{animation:bfrn 1.2s linear infinite}@keyframes bfrn{from{transform:translate(4px,-10px)}to{transform:translate(-4px,10px)}}'
           '.bf-steam{animation:bfst 3s ease-in-out infinite}@keyframes bfst{50%{opacity:.25;transform:translateY(-6px)}}'
           '.bf-flag{animation:bffl 2s ease-in-out infinite;transform-origin:118px -126px}@keyframes bffl{50%{transform:skewY(6deg)}}'
           '.bf-spin{animation:none}'
           '.bf-wheel{animation:bfwh 12s linear infinite}@keyframes bfwh{to{transform:rotate(360deg)}}')
    return ''.join(s), css


# each week's banner recipe (alt text lives in BANNER_ALT)
RECIPES = {
 'camp-oak': (19, 'winter', [('cloud', {'x': 220, 'y': 50, 'w': 220, 'c': '#E8EDF3'}), ('hills', {'y': 150, 'c': '#8C9BB0'}), ('pines', {'y': 186, 'y1': 200, 'n': 22, 'c': '#3D5A52', 'h': 66}),
              ('snow', {'y': 214}), ('bare', {'xs': [640], 'y': 222}), ('blankets', {'at': [(560, 224, '#8A2F2F'), (612, 230, '#2F5F8A'), (668, 226, '#7A5C2F'), (720, 232, '#2F7A55')]}), ('pot', {'x': 470, 'y': 232}), ('rain', {})]),
 'moon-circle': (20, 'night', [('stars', {'n': 70}), ('moon', {'x': 720, 'y': 60, 'r': 28}), ('hills', {'y': 170, 'c': '#24345C'}), ('snow', {'y': 214}),
              ('blankets', {'at': [(380, 220, '#8A2F2F'), (440, 214, '#2F5F8A'), (500, 220, '#7A5C2F'), (420, 236, '#5C3A7A'), (490, 238, '#2F7A55')]}), ('prints', {'x': 560, 'y': 240, 'n': 8, 'dx': 42, 'rise': 3, 'c': '#B7C2D6'})]),
 'walk-back': (21, 'dusk', [('sun', {'x': 600, 'y': 150}), ('hills', {'y': 150, 'c': '#5B4A6E'}), ('hills', {'y': 176, 'c': '#4F6B4A', 'amp': 6}), ('river', {'y': 232, 'c': '#4E6E8E'}),
              ('pines', {'xs': [30, 80, 130, 840, 890], 'y': 200, 'h': 70}), ('wagons', {'at': [(660, 172, .9)]}), ('prints', {'x': 170, 'y': 216, 'n': 10, 'dx': 46, 'rise': 2, 'c': '#2E3B30'})]),
 'panther-cloud': (22, 'night', [('stars', {'n': 40}), ('moon', {'x': 700, 'y': 60, 'r': 26, 'phase': 'quarter'}), ('cloud', {'x': 600, 'y': 70, 'w': 200, 'c': '#3A4670', 'op': .9}),
              ('hills', {'y': 170, 'c': '#1E2B4A'}), ('river', {'y': 204, 'c': '#24405C'}), ('limb', {'x': 560, 'y': 110, 'w': 260}), ('panther', {'x': 650, 'y': 104})]),
 'ice-voice': (23, 'winter', [('sun', {'x': 460, 'y': 90}), ('cloud', {'x': 460, 'y': 80, 'w': 340, 'c': '#FFE08A', 'op': .45}), ('hills', {'y': 156, 'c': '#9AA8BC'}), ('pines', {'y': 190, 'y1': 206, 'n': 18, 'c': '#46625A', 'h': 70}), ('snow', {'y': 216, 'fall': True})]),
 'ship-sea': (25, 'sea', [('sun', {'x': 760, 'y': 70}), ('cloud', {'x': 260, 'y': 56, 'w': 200}), ('cloud', {'x': 600, 'y': 40, 'w': 140}), ('sea', {'y': 186}), ('ship', {'x': 360, 'y': 196})]),
 'strait': (26, 'winter', [('cloud', {'x': 200, 'y': 40, 'w': 320, 'c': '#5E6B80'}), ('cloud', {'x': 700, 'y': 50, 'w': 300, 'c': '#58657A'}), ('mountains', {'y': 176, 'c': '#4A5468'}), ('sea', {'y': 200, 'c': '#2C4A66'}), ('ship', {'x': 400, 'y': 206}), ('rain', {})]),
 'porch-town': (27, 'gold', [('cloud', {'x': 700, 'y': 46, 'w': 180}), ('hills', {'y': 150, 'c': '#B9A27A', 'amp': 20}), ('ground', {'y': 214, 'c': '#A8875C'}), ('town', {'x': 20, 'y': 214, 'n': 7})]),
 'gold-creek': (28, 'day', [('mountains', {'y': 140, 'c': '#7E8CA8'}), ('pines', {'y': 186, 'y1': 196, 'n': 16, 'c': '#3B5A44', 'h': 64}), ('ground', {'y': 200, 'c': '#8A7650'}), ('tents', {'at': [(120, 212), (190, 216), (760, 214)]}), ('river', {'y': 222, 'c': '#5E8FB0'}), ('gold', {'x0': 360, 'x1': 600}), ('pan', {'x': 470, 'y': 244})]),
 'trail-hills': (29, 'dawn', [('sun', {'x': 200, 'y': 150}), ('mountains', {'y': 150, 'c': '#6B6A8E'}), ('hills', {'y': 178, 'c': '#5E7A4E', 'amp': 8}), ('path', {'x0': 300, 'qx': 470, 'qy': 216, 'x1': 640, 'y1': 182, 'w': 30}), ('pines', {'xs': [60, 110, 780, 840, 890], 'y': 200, 'h': 70}), ('burro', {'x': 520, 'y': 206})]),
 'claim-hill': (30, 'gold', [('sun', {'x': 720, 'y': 80}), ('hills', {'y': 150, 'c': '#9C8A5E', 'amp': 24}), ('hills', {'y': 190, 'c': '#7E6A44', 'amp': 10}), ('claim', {'x': 380, 'y': 214, 'w': 180, 'h': 28}), ('gold', {'x0': 380, 'x1': 560, 'n': 26})]),
 'mill-wheel': (31, 'day', [('cloud', {'x': 260, 'y': 50, 'w': 220}), ('mountains', {'y': 150, 'c': '#7E8CA8'}), ('pines', {'y': 186, 'y1': 200, 'n': 14, 'c': '#3B5A44', 'h': 64}), ('ground', {'y': 204, 'c': '#7E6A44'}), ('river', {'y': 214, 'c': '#5E8FB0'}), ('wheel', {'x': 640, 'y': 186, 'r': 44}), ('gold', {'x0': 300, 'x1': 520, 'n': 10})]),
 'year-shelf': (32, 'dusk', [('stars', {'n': 40}), ('moon', {'x': 160, 'y': 60, 'r': 22}), ('hills', {'y': 190, 'c': '#3E3A5C', 'amp': 8}), ('books', {'x': 300, 'y': 236}), ('compass', {'x': 720, 'y': 150, 'r': 52})]),
 'new-wagon': (24, 'dusk', [('stars', {'n': 18}), ('hills', {'y': 160, 'c': '#4E4A6E'}), ('snow', {'y': 214}), ('wagons', {'at': [(170, 196, 1.1), (660, 196, 1.1)]}), ('pot', {'x': 460, 'y': 232}),
              ('blankets', {'at': [(330, 230, '#8A2F2F'), (540, 230, '#2F5F8A')]})]),
}
BANNER_ALT = {
 'camp-oak': 'An icy forest camp with four blankets and a pot of corn soup',
 'moon-circle': 'A moonlit snowy camp with blankets in a circle and footprints leading away',
 'walk-back': 'A river at sunset with a covered wagon and a line of footprints',
 'panther-cloud': 'A quarter moon behind a cloud and a panther on a tree limb by a river',
 'ice-voice': 'Snowy woods under a warm yellow cloud',
 'new-wagon': 'Two covered wagons and a pot of corn soup in the snow at dusk',
 'ship-sea': 'A sailing ship on a bright blue sea',
 'strait': 'A ship in a stormy, narrow passage between dark mountains',
 'porch-town': 'A row of wooden shops with porches in a gold rush town',
 'gold-creek': 'Tents by a mountain creek and a gold pan with gold dust',
 'trail-hills': 'A burro with packs on a trail into the hills at sunrise',
 'claim-hill': 'A roped off claim on a sunny hillside with gold in the dirt',
 'mill-wheel': 'A water wheel turning beside a mill on a mountain river',
 'year-shelf': 'A shelf of books and a compass under the evening stars',
}


def _scene(key):
    seed, sky, layers = RECIPES[key]
    svg, css = banner_scene(key.replace('-', ''), seed, sky, layers)
    return svg.replace('role="img">', 'role="img" aria-label="%s">' % BANNER_ALT[key], 1), css


def token_spoon(size=120, cls='keep'):
    """By the Great Horn Spoon! chapter token: a carved horn spoon on a paper tag."""
    return ('<svg class="%s" viewBox="0 0 120 120" width="%d" height="%d" aria-hidden="true">'
            '<rect x="12" y="12" width="96" height="96" rx="6" fill="#FFFBF1" stroke="#E5D3AE" stroke-width="2" transform="rotate(3 60 60)"/>'
            '<g transform="rotate(-38 60 60)"><ellipse cx="60" cy="34" rx="15" ry="20" fill="#5C4030"/><ellipse cx="60" cy="33" rx="11" ry="15" fill="#8A6448"/><ellipse cx="56" cy="28" rx="4" ry="6" fill="#B58D6A" opacity=".8"/>'
            '<path d="M57 52 Q55 80 60 98 Q65 80 63 52Z" fill="#6B4A36"/><path d="M58 62 H62 M58 72 H62 M59 82 H61" stroke="#3A2618" stroke-width="1.5"/></g>'
            '<rect x="40" y="6" width="40" height="13" fill="#F2E3B8" opacity=".85" transform="rotate(5 60 12)"/></svg>') % (cls, size, size)


def token_compass(size=120, cls='keep'):
    """Year wrap-up token (weeks 31-32): an expedition compass on a paper tag."""
    return ('<svg class="%s" viewBox="0 0 120 120" width="%d" height="%d" aria-hidden="true">'
            '<rect x="12" y="12" width="96" height="96" rx="6" fill="#FFFBF1" stroke="#E5D3AE" stroke-width="2" transform="rotate(-3 60 60)"/>'
            '<circle cx="60" cy="62" r="32" fill="#F7EBD0" stroke="#C7922C" stroke-width="5"/><circle cx="60" cy="62" r="24" fill="none" stroke="#E5D3AE" stroke-width="2" stroke-dasharray="3 4"/>'
            '<path d="M60 38 L67 62 L60 86 L53 62Z" fill="#1F3F7A"/><path d="M60 38 L67 62 L53 62Z" fill="#B5476B"/><circle cx="60" cy="62" r="4" fill="#C7922C"/>'
            '<rect x="56" y="24" width="8" height="8" rx="2" fill="#C7922C"/>'
            '<rect x="40" y="6" width="40" height="13" fill="#F2E3B8" opacity=".85" transform="rotate(-5 60 12)"/></svg>') % (cls, size, size)


BANNERS = {'river': banner_river}
BANNERS.update({k: (lambda k=k: _scene(k)) for k in RECIPES})
TOKENS = {'stone': token_stone, 'spoon': token_spoon, 'compass': token_compass}
STAMPS = {'stone': journal_stamp_stone, 'spoon': lambda: token_spoon(60, 'pcs'), 'compass': lambda: token_compass(60, 'pcs')}
