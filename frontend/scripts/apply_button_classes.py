from pathlib import Path
import re

ROOT = Path(r"c:\Pitchly\frontend\src")

PRIMARY_OLD = re.compile(
    r'className="inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium text-white"\s*\n\s*style=\{\{\s*background:\s*[\'"]linear-gradient\(135deg, var\(--primary\), var\(--primary-hover\)\)[\'"],?\s*\}\}',
    re.MULTILINE,
)
PRIMARY_OLD2 = re.compile(
    r'className="inline-flex items-center gap-2 self-start rounded-lg px-4 py-2 text-sm font-medium text-white"\s*\n\s*style=\{\{\s*background:\s*[\'"]linear-gradient\(135deg, var\(--primary\), var\(--primary-hover\)\)[\'"],?\s*\}\}',
    re.MULTILINE,
)
PRIMARY_OLD3 = re.compile(
    r'className="inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium text-white disabled:opacity-70"\s*\n\s*style=\{\{\s*background:\s*[\'"]linear-gradient\(135deg, var\(--primary\), var\(--primary-hover\)\)[\'"],?\s*\}\}',
    re.MULTILINE,
)
PRIMARY_OLD4 = re.compile(
    r'className="rounded-lg px-4 py-2 text-sm font-medium text-white disabled:opacity-70"\s*\n\s*style=\{\{\s*background:\s*[\'"]linear-gradient\(135deg, var\(--primary\), var\(--primary-hover\)\)[\'"],?\s*\}\}',
    re.MULTILINE,
)
PRIMARY_OLD5 = re.compile(
    r'className="flex w-full items-center justify-center rounded-lg py-2\.5 text-sm font-medium text-white transition-opacity disabled:opacity-70"\s*\n\s*style=\{\{\s*background:\s*[\'"]linear-gradient\(135deg, var\(--primary\), var\(--primary-hover\)\)[\'"],?\s*\}\}',
    re.MULTILINE,
)
PRIMARY_OLD6 = re.compile(
    r'className="rounded-lg px-5 py-2\.5 text-sm font-medium text-white transition-opacity hover:opacity-90"',
    re.MULTILINE,
)
PRIMARY_OLD7 = re.compile(
    r'className="mt-6 inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium text-white"\s*\n\s*style=\{\{\s*background:\s*[\'"]linear-gradient\(135deg, var\(--primary\), var\(--primary-hover\)\)[\'"],?\s*\}\}',
    re.MULTILINE,
)

CANCEL_OLD = 'className="rounded-lg border px-4 py-2 text-sm" style={{ borderColor: \'var(--border)\', color: \'var(--text-muted)\', background: \'var(--bg-subtle)\' }}'
CANCEL_OLD3 = 'className="rounded-lg border px-4 py-2 text-sm font-medium transition-colors" style={{ borderColor: \'var(--border)\', color: \'var(--text-muted)\', background: \'var(--bg-subtle)\' }}'

IMPORT_LINE = "import { btnPrimary, btnSecondary, btnDanger, btnGhost, btnIcon, btnTab } from '@/utils/buttonClasses';\n"

def ensure_import(content, needs):
    if not needs:
        return content
    if 'buttonClasses' in content:
        return content
    # after last import block
    m = re.search(r"(import .+ from .+;\n)+", content)
    if m:
        end = m.end()
        return content[:end] + IMPORT_LINE + content[end:]
    return IMPORT_LINE + content

def process_file(path: Path):
    text = path.read_text(encoding="utf-8")
    orig = text
    needs = False

    for pat, repl in [
        (PRIMARY_OLD, 'className={btnPrimary}'),
        (PRIMARY_OLD2, 'className={btnPrimary}'),
        (PRIMARY_OLD3, 'className={btnPrimary}'),
        (PRIMARY_OLD4, 'className={btnPrimary}'),
        (PRIMARY_OLD5, 'className={btnPrimary}'),
        (PRIMARY_OLD6, 'className={btnPrimary}'),
        (PRIMARY_OLD7, 'className={btnPrimary}'),
    ]:
        if pat.search(text):
            text = pat.sub(repl, text)
            needs = True

    if CANCEL_OLD in text:
        text = text.replace(CANCEL_OLD, 'className={btnSecondary}')
        needs = True
    if CANCEL_OLD3 in text:
        text = text.replace(CANCEL_OLD3, 'className={btnSecondary}')
        needs = True

    # danger delete buttons
    text2 = text
    text = re.sub(
        r'className="rounded-lg border px-4 py-2 text-sm" style=\{\{ borderColor: \'var\(--danger\)\', color: \'var\(--danger\)\' \}\}',
        'className={btnDanger}',
        text,
    )
    if text != text2:
        needs = True

    text2 = text
    text = re.sub(
        r'className="rounded-lg px-4 py-2 text-sm font-medium text-white disabled:opacity-70"\s*\n\s*style=\{\{\s*background:\s*\'linear-gradient\(135deg, var\(--primary\), var\(--primary-hover\)\)\',\s*\}\}',
        'className={btnPrimary}',
        text,
    )
    if text != text2:
        needs = True

    if needs:
        text = ensure_import(text, True)

    if text != orig:
        path.write_text(text, encoding="utf-8")
        print("updated", path.relative_to(ROOT))

for p in ROOT.rglob("*.jsx"):
    if "node_modules" in str(p):
        continue
    process_file(p)

print("done")
