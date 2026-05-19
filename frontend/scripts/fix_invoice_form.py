from pathlib import Path

path = Path(__file__).resolve().parent.parent / "src/components/invoices/InvoiceFormFields.jsx"
text = path.read_text(encoding="utf-8")

line_item_row = """          <div key={index} className="grid grid-cols-12 items-end gap-2">
            <div className="col-span-5">
              <Input
                placeholder="Description"
                value={item.description}
                onChange={(e) => updateLineItem(index, 'description', e.target.value)}
                className="rounded-lg text-sm"
                style={inputStyle}
              />
            </div>
            <motionLoader />
          </div>"""

line_item_row = line_item_row.replace("motionLoader", "PLACEHOLDER_X")
line_item_row = line_item_row.replace(
    "PLACEHOLDER_X",
    """<div className="col-span-2">
              <Input
                type="number"
                min="0"
                placeholder="Qty"
                value={item.quantity}
                onChange={(e) => updateLineItem(index, 'quantity', e.target.value)}
                className="rounded-lg text-sm"
                style={inputStyle}
              />
            </motionLoader>
            <motionLoader />
            <motionLoader />""",
)
# fix nested placeholders
line_item_row = line_item_row.replace("motionLoader", "div")
line_item_row = line_item_row.replace(
    """<div className="col-span-2">
              <Input
                type="number"
                min="0"
                placeholder="Qty"
                value={item.quantity}
                onChange={(e) => updateLineItem(index, 'quantity', e.target.value)}
                className="rounded-lg text-sm"
                style={inputStyle}
              />
            </div>
            <div />
            <motionLoader />""",
    """<div className="col-span-2">
              <Input
                type="number"
                min="0"
                placeholder="Qty"
                value={item.quantity}
                onChange={(e) => updateLineItem(index, 'quantity', e.target.value)}
                className="rounded-lg text-sm"
                style={inputStyle}
              />
            </div>
            <div className="col-span-2">
              <Input
                type="number"
                min="0"
                step="0.01"
                placeholder="Price"
                value={item.unitPrice}
                onChange={(e) => updateLineItem(index, 'unitPrice', e.target.value)}
                className="rounded-lg text-sm"
                style={inputStyle}
              />
            </div>
            <div className="col-span-2 text-right text-sm" style={{ color: 'var(--text-muted)' }}>
              {formatMoney((Number(item.quantity) || 0) * (Number(item.unitPrice) || 0))}
            </div>
            <div className="col-span-1 flex justify-end">
              <button
                type="button"
                onClick={() =>
                  setForm((p) => ({
                    ...p,
                    lineItems: p.lineItems.filter((_, i) => i !== index),
                  }))
                }
                className="rounded p-1"
                style={{ color: 'var(--danger)' }}
              >
                <Trash2 size={14} />
              </button>
            </div>""",
)

print("patch script - run manually")
