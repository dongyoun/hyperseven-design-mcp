"""Writes the example of the npm README to files, unchanged, so that a test runs what the page says."""
import re, sys
from pathlib import Path

here = Path(__file__).resolve().parent.parent
out = Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True)
blocks = re.findall(r"```(\w+)\n(.*?)```", (here / "npm/hyperseven-design/README.md").read_text(encoding="utf-8"), re.S)
for name, kind, word in (("poster.json", "json", "add_rect"), ("poster.sh", "bash", "preflight poster.ond")):
    found = [t for k, t in blocks if k == kind and word in t]
    assert len(found) == 1, (name, len(found))
    (out / name).write_text(found[0], encoding="utf-8")
