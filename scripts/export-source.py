"""Write a portable source ZIP with an explicit inclusion list. No runtime data."""

from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED

ROOT = Path(__file__).resolve().parents[1]
DEST = ROOT / "public/downloads/Implant2Guide-Option-A.zip"
ROOT_FILES = [
    ".gitignore", ".env.example", ".node-version", "README.md", "render.yaml",
    "package.json", "package-lock.json", "tsconfig.json", "next.config.ts",
    "postcss.config.mjs", "eslint.config.mjs", "drizzle.config.ts",
    "scripts/export-source.py",
    "public/images/cbct-planning-blue.jpg", "public/images/dr-anitha-chesetti.jpg",
    "public/images/logo-emblem.png",
]


def files_to_export():
    yield from (ROOT / name for name in ROOT_FILES)
    for folder, suffixes in [("src", {".ts", ".tsx", ".css"}), ("drizzle", {".sql", ".json"})]:
        yield from sorted(p for p in (ROOT / folder).rglob("*") if p.is_file() and p.suffix in suffixes)


def main():
    DEST.parent.mkdir(parents=True, exist_ok=True)
    sources = list(files_to_export())
    temp = DEST.with_suffix(".tmp")
    try:
        with ZipFile(temp, "w", ZIP_DEFLATED, compresslevel=9) as archive:
            for source in sources:
                rel = source.relative_to(ROOT)
                if not source.is_file() or source.is_symlink() or source.resolve() != source:
                    raise ValueError(f"Expected a real project file: {rel}")
                if any(part.startswith(".env") and part != ".env.example" for part in rel.parts):
                    raise ValueError(f"Unexpected environment file: {rel}")
                archive.write(source, f"Implant2Guide/{rel.as_posix()}")
        temp.replace(DEST)
    finally:
        temp.unlink(missing_ok=True)
    print(f"Exported {len(sources)} source files to {DEST.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
