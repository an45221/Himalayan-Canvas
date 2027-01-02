"""Rebuild Himalayan-salt-caravans.html (one file, works offline) from index.html and its scripts."""
import pathlib
d = pathlib.Path(__file__).parent
page = (d / "index.html").read_text(encoding="utf8")
for name in ("three.min.js", "journey.js"):
    tag = f'<script src="{name}"></script>'
    assert page.count(tag) == 1, name
    page = page.replace(tag, "<script>\n" + (d / name).read_text(encoding="utf8") + "\n</script>")
(d / "Himalayan-salt-caravans.html").write_text(page, encoding="utf8", newline="\n")
