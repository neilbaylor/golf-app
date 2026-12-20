#!/usr/bin/env python3
"""The countydown placeholder crest (until Neil draws the real one): a plain cream roundel, a slate-blue ring, '6' and 'WIP'. Prints a data URL."""
import io, base64, sys
from PIL import Image, ImageDraw, ImageFont
S = 4; N = 256 * S
im = Image.new('RGBA', (N, N), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
d.ellipse([6 * S, 6 * S, N - 6 * S, N - 6 * S], fill='#f3eddc', outline='#2f4a5c', width=14 * S)
d.ellipse([30 * S, 30 * S, N - 30 * S, N - 30 * S], outline='#2f4a5c', width=3 * S)
f1 = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf', 120 * S); f2 = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 30 * S)
d.text((N / 2, N / 2 - 12 * S), '6', font=f1, fill='#2f4a5c', anchor='mm'); d.text((N / 2, N / 2 + 70 * S), 'WIP', font=f2, fill='#2f4a5c', anchor='mm')
im = im.resize((160, 160), Image.LANCZOS).quantize(colors=24, method=Image.Quantize.FASTOCTREE)
b = io.BytesIO(); im.save(b, 'PNG', optimize=True)
print('data:image/png;base64,' + base64.b64encode(b.getvalue()).decode())
