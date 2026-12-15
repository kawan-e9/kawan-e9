#!/usr/bin/env python3
"""Simulasi lebar teks widget darurat Kawan E9 (2x3 dan 2x2) pada lebar
minimum 110dp. Faktor lebar konservatif per karakter bold sans."""
CASES = [
    ("1577-0071", 20, 13, 74), ("1577-1366", 20, 13, 74),
    ("KAWAN E9 · DARURAT", 13, 9, 90),
    ("Buka aplikasi ›", 10, 8, 90),
    ("1577-0071 · Kerja", 15, 8.5, 80), ("1577-1366 · Danuri", 15, 8.5, 80),
    ("112 · Polisi", 15, 10, 80), ("KAWAN E9 · DARURAT", 11, 8.5, 94),
]
# Label tall boleh 2 baris: kata terpanjang harus muat
WORDS = [("Konsultasi", 11, 8.5, 74), ("pekerja", 11, 8.5, 74), ("ambulans", 11, 8.5, 74)]
def width(text, sp):
    return sum(0.55 if c.isdigit() else 0.30 if c == " " else 0.38 if c in "·›/-" else 0.54 for c in text) * sp
fail = 0
for text, fmax, fmin, room in CASES + WORDS:
    sp = fmax
    while sp > fmin and width(text, sp) > room:
        sp -= 0.5
    ok = width(text, sp) <= room
    print(f"{'OK ' if ok else 'GAGAL'} {text!r} {sp}sp lebar~{width(text,sp):.0f}dp ruang {room}dp")
    fail += 0 if ok else 1
raise SystemExit(1 if fail else 0)
