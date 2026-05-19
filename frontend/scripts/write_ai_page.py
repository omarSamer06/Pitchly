from pathlib import Path

layout = r"""
      <div className="grid gap-6 xl:grid-cols-[1fr_400px]">
        <div className="space-y-5">
          <div className="rounded-2xl p-5" style={cardStyle}>
            <h2 className="mb-4 font-medium" style={{ color: 'var(--text-primary)' }}>Pitch Writer</h2>
            <div className="space-y-3">
              <div>
                <Label className="mb-1 block text-xs uppercase tracking-wide" style={{ color: 'var(--text-label)' }}>Client Name</Label>
                <Input value={pitchForm.clientName} onChange={(e) => setPitchForm({ ...pitchForm, clientName: e.target.value })} className="rounded-lg" style={inputStyle} />
              </__D__>
              <div>
                <Label className="mb-1 block text-xs uppercase tracking-wide" style={{ color: 'var(--text-label)' }}>Project Description</Label>
                <textarea value={pitchForm.projectDescription} onChange={(e) => setPitchForm({ ...pitchForm, projectDescription: e.target.value })} rows={3} className="w-full resize-none rounded-lg border px-3 py-2 text-sm outline-none" style={inputStyle} />
              </__D__>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <Label className="mb-1 block text-xs uppercase tracking-wide" style={{ color: 'var(--text-label)' }}>Budget (optional)</Label>
                  <Input value={pitchForm.budget} onChange={(e) => setPitchForm({ ...pitchForm, budget: e.target.value })} className="rounded-lg" style={inputStyle} />
                </__D__>
                <div>
                  <Label className="mb-1 block text-xs uppercase tracking-wide" style={{ color: 'var(--text-label)' }}>Timeline (optional)</Label>
                  <Input value={pitchForm.timeline} onChange={(e) => setPitchForm({ ...pitchForm, timeline: e.target.value })} className="rounded-lg" style={inputStyle} />
                </__D__>
              </__D__>
              <button type="button" disabled={pitch.isStreaming} onClick={() => pitch.startStream('/ai/pitch', pitchForm)} className={primaryBtn} style={{ background: 'linear-gradient(135deg, var(--primary), var(--primary-hover))' }}>Generate Pitch</button>
            </__D__>
            <StreamingOutput output={pitch.output} isStreaming={pitch.isStreaming} />
            {pitch.error && <p className="mt-2 text-xs" style={{ color: 'var(--danger)' }}>{pitch.error}</p>}
          </__D__>

          <div className="rounded-2xl p-5" style={cardStyle}>
            <h2 className="mb-4 font-medium" style={{ color: 'var(--text-primary)' }}>Copy Generator</h2>
            <div className="space-y-3">
              <motionLoader />
            </__D__>
            <StreamingOutput output={copy.output} isStreaming={copy.isStreaming} />
            {copy.error && <p className="mt-2 text-xs" style={{ color: 'var(--danger)' }}>{copy.error}</p>}
          </__D__>

          <motionLoader />
        </__D__>

        <div className="xl:sticky xl:top-6 xl:self-start">
          <AIChat />
        </__D__>
      </__D__>
"""

# Build copy generator fields and remaining cards in separate append
copy_fields = r"""
              <motionLoader />
"""

layout = layout.replace("</__D__>", "</motionLoader>")
layout = layout.replace("motionLoader", "div")

# Too incomplete - write full file from scratch in python with all content
full = Path(__file__).parent / "ai_page_body.txt"
if not full.exists():
    full.write_text("placeholder", encoding="utf-8")

print("use manual completion")
