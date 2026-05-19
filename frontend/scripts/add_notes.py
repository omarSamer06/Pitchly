from pathlib import Path

p = Path(__file__).resolve().parent.parent / "src/components/invoices/InvoiceFormFields.jsx"
t = p.read_text(encoding="utf-8")
notes = """    <div>
      <Label className="mb-1 block text-xs uppercase tracking-wide" style={{ color: 'var(--text-label)' }}>
        Notes
      </Label>
      <textarea
        value={form.notes}
        onChange={(e) => setForm({ ...form, notes: e.target.value })}
        rows={3}
        className="w-full resize-none rounded-lg border px-3 py-2 text-sm outline-none"
        style={inputStyle}
      />
    </div>

"""
marker = "    <motionLoader />\n\n    <DialogFooter"
if marker in t:
    t = t.replace(marker, notes + "    <DialogFooter")
else:
    marker2 = "    <div />\n\n    <DialogFooter"
    t = t.replace(marker2, notes + "    <DialogFooter")
t = t.replace("motionLoader", "motionLoader")
t = t.replace("motionLoader", "div")
p.write_text(t, encoding="utf-8")
print("done")
