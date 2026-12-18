import json
import os
import re
import shutil
import sys
from pathlib import Path


def build_site(root: Path) -> None:
    home = root / "home.html"
    navigation = root / "site-nav.js"
    landing = root / "500.html"
    favicon = root / "favicon.svg"
    if not favicon.is_file():
        raise SystemExit("Missing favicon.svg")
    if not all(path.is_file() for path in (home, navigation, landing)):
        raise SystemExit("The site requires 500.html, home.html, and site-nav.js.")

    index = root / "index.html"
    goat = root / "goat.html"
    if index.exists() or goat.exists():
        raise SystemExit("index.html and goat.html are reserved for generated pages.")

    pages = []
    for page in sorted(root.rglob("*")):
        if not page.is_file() or page.suffix.lower() not in {".html", ".htm"}:
            continue

        source = page.read_text(encoding="utf-8-sig")
        href = Path(os.path.relpath(favicon, page.parent)).as_posix()
        icon = f'<link rel="icon" type="image/svg+xml" href="{href}">'
        icon_pattern = r"""<link\b[^>]*\brel\s*=\s*["'](?:shortcut\s+)?icon["'][^>]*>"""
        if re.search(icon_pattern, source, re.I):
            source = re.sub(icon_pattern, icon, source, flags=re.I)
        else:
            head_end = re.search(r"</head\s*>|<body\b", source, re.I)
            pos = head_end.start() if head_end else 0
            source = source[:pos] + icon + "\n" + source[pos:]
        if page == landing:
            page.write_text(source, encoding="utf-8")
            continue
        pages.append(page.relative_to(root).as_posix())
        if "data-goat-site-nav" in source:
            page.write_text(source, encoding="utf-8")
            continue

        relative_script = Path(os.path.relpath(navigation, page.parent)).as_posix()
        tag = f'<script src="{relative_script}" data-goat-site-nav defer></script>\n'
        closing_body = re.search(r"</body\s*>", source, re.IGNORECASE)
        position = closing_body.start() if closing_body else len(source)
        page.write_text(source[:position] + "\n" + tag + source[position:], encoding="utf-8")

    manifest = json.dumps(pages, ensure_ascii=False, indent=2)
    (root / "pages.json").write_text(manifest + "\n", encoding="utf-8")
    shutil.copyfile(landing, index)
    shutil.copyfile(home, goat)
    print(f"Prepared {len(pages)} HTML pages.")


if __name__ == "__main__":
    build_site(Path(sys.argv[1]))
