from pathlib import Path

p = Path(__file__).resolve().parent.parent / "src/pages/ai/AIAssistantPage.jsx"
t = p.read_text(encoding="utf-8")

inner = """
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
""".replace("</__D__>", "</motionLoader>").replace("motionLoader", "div")

old = """            <motionLoader />
            <StreamingOutput output={report.output} isStreaming={report.isStreaming} />"""

new = f"""            <div className="space-y-3">
{inner}
            </__D__>
            <StreamingOutput output={{report.output}} isStreaming={{report.isStreaming}} />""".replace("</__D__>", "</motionLoader>").replace("motionLoader", "div")

# fix double braces from f-string - use format carefully
new = """            <motionLoader />
            <StreamingOutput output={report.output} isStreaming={report.isStreaming} />"""
new = """            <div className="space-y-3">
""" + inner + """
            </div>
            <StreamingOutput output={report.output} isStreaming={report.isStreaming} />"""

t = t.replace(old, new)
t = t.replace("motionLoader", "div")
p.write_text(t, encoding="utf-8")
print("fixed")
