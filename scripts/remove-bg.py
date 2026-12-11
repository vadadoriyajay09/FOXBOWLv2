"""Remove the white background from the story cutouts with rembg.

Setup (once):  python -m venv .venv && .venv/Scripts/python -m pip install "rembg[cpu]" pillow
Run:           npm run cutouts            (only cutouts whose original changed)
               npm run cutouts -- --force (all of them)
               npm run cutouts -- leaves  (just one)

Reads  assets/story/<name>.png   (originals are never modified)
Writes .cache/cutouts/<name>.png (transparent). scripts/process-images.mjs then trims,
de-watermarks and converts them to WebP in src/assets/cutouts/.
The first run downloads the isnet-general-use model (~179 MB) into ~/.rembg/models.
"""
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "assets", "story")
OUT = os.path.join(ROOT, ".cache", "cutouts")
ALL = ["leaves", "black-seed", "makhana-1", "makhana-2", "makhana-3", "makhana-4", "truck", "sack", "kadai-cutout"]
# Solid objects on plain white: the model's soft mask is clean, and pymatting's solver (which reserves
# ~2 GB whatever the image size) is skipped
NO_MATTING = {"truck", "sack", "kadai-cutout"}

args = [a for a in sys.argv[1:] if not a.startswith("--")]
force = "--force" in sys.argv
unknown = [a for a in args if a not in ALL]
if unknown:
    sys.exit(f"Unknown cutout(s): {', '.join(unknown)}. Valid: {', '.join(ALL)}")


def stale(name: str) -> bool:
    src, out = os.path.join(SRC, name + ".png"), os.path.join(OUT, name + ".png")
    return force or not os.path.exists(out) or os.path.getmtime(src) > os.path.getmtime(out)


todo = [n for n in (args or ALL) if stale(n)]
if not todo:
    print("[cutouts] all up to date")
    sys.exit(0)

from PIL import Image  # noqa: E402  (imported late so the up-to-date check stays instant)
from rembg import new_session, remove  # noqa: E402

os.makedirs(OUT, exist_ok=True)
session = new_session("isnet-general-use")
for name in todo:
    im = Image.open(os.path.join(SRC, name + ".png")).convert("RGB")
    if name in NO_MATTING:
        res = remove(im, session=session)
    else:
      try:
        res = remove(
            im,
            session=session,
            alpha_matting=True,
            alpha_matting_foreground_threshold=240,
            alpha_matting_background_threshold=15,
            alpha_matting_erode_size=8,
        )
      except MemoryError:
        # pymatting's solver reserves ~2 GB whatever the image size; on a machine without that free,
        # use the model's own soft mask (fine for solid objects on plain white: truck, sack, kadai)
        print(f"[cutouts] {name}: not enough memory for alpha matting, using the plain mask", flush=True)
        res = remove(im, session=session)
    res.save(os.path.join(OUT, name + ".png"))
    print(f"[cutouts] {name} -> bbox {res.getbbox()}", flush=True)
