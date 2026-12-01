import json
import os
import re
import shutil
import sys
from pathlib import Path


def build_site(root: Path) -> None:
    home = root / "home.html"
    navigation = root / "site-nav.js"
    if not home.is_file() or not navigation.is_file():
        raise SystemExit("The site requires home.html and site-nav.js.")

    index = root / "index.html"
    if index.exists():
        raise SystemExit("index.html is reserved for the generated homepage.")

    pages = []
    for page in sorted(root.rglob("*")):
        if not page.is_file() or page.suffix.lower() not in {".html", ".htm"}:
            continue

        pages.append(page.relative_to(root).as_posix())
        source = page.read_text(encoding="utf-8-sig")
        if "data-goat-site-nav" in source:
            continue

        relative_script = Path(os.path.relpath(navigation, page.parent)).as_posix()
        tag = f'<script src="{relative_script}" data-goat-site-nav defer></script>\n'
        closing_body = re.search(r"</body\s*>", source, re.IGNORECASE)
        position = closing_body.start() if closing_body else len(source)
        page.write_text(source[:position] + "\n" + tag + source[position:], encoding="utf-8")

    manifest = json.dumps(pages, ensure_ascii=False, indent=2)
    (root / "pages.json").write_text(manifest + "\n", encoding="utf-8")
    shutil.copyfile(home, index)
    print(f"Prepared {len(pages)} HTML pages.")


if __name__ == "__main__":
    build_site(Path(sys.argv[1]))
