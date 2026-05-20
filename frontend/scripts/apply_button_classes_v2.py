from pathlib import Path

ROOT = Path(r"c:\Pitchly\frontend\src")

REPLACEMENTS = [
    (
        'className="rounded-lg px-4 py-2 text-sm font-medium text-white disabled:opacity-70" style={{ background: \'linear-gradient(135deg, var(--primary), var(--primary-hover))\' }}',
        'className={btnPrimary}',
    ),
    (
        "style={{ background: 'linear-gradient(135deg, var(--primary), var(--primary-hover))' }}",
        "",
    ),
    (
        'className={primaryBtn} style={{ background: \'linear-gradient(135deg, var(--primary), var(--primary-hover))\' }}',
        'className={btnPrimary}',
    ),
    (
        'className="rounded-lg border px-4 py-2 text-sm" style={{ borderColor: \'var(--border)\', color: \'var(--text-primary)\', background: \'var(--bg-subtle)\' }}',
        'className={btnSecondary}',
    ),
    (
        'className="rounded-lg border px-4 py-2 text-sm font-medium transition-colors" style={{ borderColor: \'var(--border)\', color: \'var(--text-muted)\', background: \'var(--bg-subtle)\' }}',
        'className={btnSecondary}',
    ),
    (
        'className="rounded p-1" style={{ color: \'var(--danger)\' }}',
        'className="btn-danger-icon"',
    ),
    (
        'className="rounded-lg p-2 transition-colors"\n            style={{ color: \'var(--text-label)\' }}',
        'className={btnIcon}',
    ),
]

IMPORT = "import { btnPrimary, btnSecondary, btnDanger, btnGhost, btnIcon, btnTab, btnSegment } from '@/utils/buttonClasses';\n"

files_touch = [
    "pages/ai/AIAssistantPage.jsx",
    "pages/landing/LandingPage.jsx",
    "pages/invoices/InvoiceDetailPage.jsx",
    "components/ai/AIChat.jsx",
    "components/campaigns/CommentThread.jsx",
    "components/portal/PortalDeliverableCard.jsx",
    "components/team/InviteMemberModal.jsx",
    "components/clients/ClientFormModal.jsx",
    "pages/portal/PortalInvoicesPage.jsx",
    "components/ui/ErrorBoundary.jsx",
    "pages/NotFoundPage.jsx",
    "components/campaigns/CampaignFormModal.jsx",
    "components/invoices/InvoiceFormFields.jsx",
    "components/campaigns/DeliverableFormModal.jsx",
    "components/team/TeamMemberCard.jsx",
    "components/campaigns/DeliverableModal.jsx",
    "components/ai/StreamingOutput.jsx",
    "components/portal/PortalLayout.jsx",
]

for rel in files_touch:
    p = ROOT / rel
    if not p.exists():
        continue
    text = p.read_text(encoding="utf-8")
    orig = text
    for old, new in REPLACEMENTS:
        text = text.replace(old, new)
    if "buttonClasses" not in text and rel not in ("pages/landing/LandingPage.jsx",):
        # landing has its own const - handle separately
        if any(x in text for x in ("btnPrimary", "btnSecondary", "btnDanger", "btnIcon", "btnTab", "btnSegment")):
            m = __import__("re").search(r"(import .+ from .+;\n)+", text)
            if m:
                text = text[: m.end()] + IMPORT + text[m.end() :]
    if text != orig:
        p.write_text(text, encoding="utf-8")
        print("ok", rel)

print("v2 done")
