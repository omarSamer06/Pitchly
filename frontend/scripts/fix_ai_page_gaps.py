from pathlib import Path

p = Path(__file__).resolve().parent.parent / "src/pages/ai/AIAssistantPage.jsx"
t = p.read_text(encoding="utf-8")

copy_extra = """              <div>
                <Label className="mb-1 block text-xs uppercase tracking-wide" style={{ color: 'var(--text-label)' }}>Target Audience (optional)</Label>
                <Input value={copyForm.targetAudience} onChange={(e) => setCopyForm({ ...copyForm, targetAudience: e.target.value })} className="rounded-lg" style={inputStyle} />
              </__D__>
              <div>
                <Label className="mb-1 block text-xs uppercase tracking-wide" style={{ color: 'var(--text-label)' }}>Word Count (optional)</Label>
                <Input value={copyForm.wordCount} onChange={(e) => setCopyForm({ ...copyForm, wordCount: e.target.value })} className="rounded-lg" style={inputStyle} />
              </__D__>
""".replace("</__D__>", "</motionLoader>").replace("motionLoader", "div")

report_block = """            <div className="space-y-3">
              <div>
                <Label className="mb-1 block text-xs uppercase tracking-wide" style={{ color: 'var(--text-label)' }}>Campaign</Label>
                <select value={campaignId} onChange={(e) => setCampaignId(e.target.value)} className="w-full rounded-lg border px-3 py-2 text-sm outline-none" style={inputStyle}>
                  <option value="">Select campaign</option>
                  {campaigns.map((c) => (
                    <option key={c._id} value={c._id}>{c.title}</option>
                  ))}
                </select>
              </__D__>
              <button type="button" disabled={report.isStreaming || !campaignId} onClick={() => report.startStream(`/ai/report/${campaignId}`, {})} className={primaryBtn} style={{ background: 'linear-gradient(135deg, var(--primary), var(--primary-hover))' }}>Generate Report</button>
            </__D__>
""".replace("</__D__>", "</motionLoader>").replace("motionLoader", "div")

t = t.replace(
    "              <motionLoader />\n              <button type=\"button\" disabled={copy.isStreaming}",
    copy_extra + "              <button type=\"button\" disabled={copy.isStreaming}",
)
t = t.replace(
    "            <motionLoader />\n            <StreamingOutput output={report.output}",
    report_block + "\n            <StreamingOutput output={report.output}",
)
t = t.replace("motionLoader", "motionLoader")
t = t.replace("motionLoader", "div")

p.write_text(t, encoding="utf-8")
print("done")
