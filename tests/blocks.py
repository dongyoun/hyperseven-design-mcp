"""blocks.py <folder> [guide.md]: writes the example of the npm README, and the Windows lines of the guide, to files unchanged,
so that a test runs what the pages say."""
import re, sys
from pathlib import Path

out = Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True)


def block(page, kind, word):
    found = [t for k, t in re.findall(r"```(\w+)\n(.*?)```", Path(page).read_text(encoding="utf-8"), re.S) if k == kind and word in t]
    assert len(found) == 1, (word, len(found))
    return found[0]


readme = Path(__file__).resolve().parent.parent / "npm/hyperseven-design/README.md"
files = {"poster.json": block(readme, "json", "add_rect"), "poster.sh": block(readme, "bash", "preflight poster.ond")}
files["poster.ps1"] = files["poster.sh"]  # the same lines work in PowerShell
if len(sys.argv) > 2:
    files["install-windows.ps1"] = block(sys.argv[2], "powershell", "design-setup.exe")
for name, text in files.items():
    (out / name).write_bytes(text.encode("utf-8"))
