from pathlib import Path

body = Path(__file__).parent / "invoice_detail_body.txt"
page = Path(__file__).parent.parent / "src/pages/invoices/InvoiceDetailPage.jsx"

extra = """
      <div className="mt-8 overflow-hidden rounded-xl" style={{ background: 'var(--bg-subtle)' }}>
        <table className="w-full text-sm">
          <thead>
            <tr style={{ color: 'var(--text-label)' }}>
              <th className="px-4 py-3 text-left font-medium">Description</th>
              <th className="px-4 py-3 text-right font-medium">Qty</th>
              <th className="px-4 py-3 text-right font-medium">Unit</th>
              <th className="px-4 py-3 text-right font-medium">Total</th>
            </tr>
          </thead>
          <tbody>
            {(invoice.lineItems || []).map((item, i) => (
              <tr key={i} style={{ color: 'var(--text-primary)', borderTop: '0.5px solid var(--border)' }}>
                <td className="px-4 py-3">{item.description}</td>
                <td className="px-4 py-3 text-right">{item.quantity}</td>
                <td className="px-4 py-3 text-right">{formatMoney(item.unitPrice)}</td>
                <td className="px-4 py-3 text-right">{formatMoney((item.quantity || 0) * (item.unitPrice || 0))}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </__D__>

      <div className="mt-4 flex flex-col items-end gap-1 text-sm">
        <p style={{ color: 'var(--text-muted)' }}>Subtotal: {formatMoney(invoice.subtotal)}</p>
        <p style={{ color: 'var(--text-muted)' }}>Tax: {formatMoney(invoice.tax)}</p>
        <p className="text-xl font-medium" style={{ color: 'var(--text-primary)' }}>Total: {formatMoney(invoice.total)}</p>
      </__D__>

      <div className="mt-8 flex flex-wrap gap-2">
        {invoice.status === 'draft' && (
          <>
            <button type="button" disabled={isActing} onClick={() => runAction(() => sendInvoice(id), 'Invoice sent')} className="rounded-lg px-4 py-2 text-sm font-medium text-white disabled:opacity-70" style={{ background: 'linear-gradient(135deg, var(--primary), var(--primary-hover))' }}>Send Invoice</button>
            <button type="button" onClick={() => setEditOpen(true)} className="rounded-lg border px-4 py-2 text-sm" style={{ borderColor: 'var(--border)', color: 'var(--text-primary)', background: 'var(--bg-subtle)' }}>Edit</button>
            <button type="button" disabled={isActing} onClick={handleDelete} className="rounded-lg border px-4 py-2 text-sm" style={{ borderColor: 'var(--danger)', color: 'var(--danger)' }}>Delete</button>
          </>
        )}
        {['sent', 'overdue'].includes(invoice.status) && (
          <>
            <button type="button" disabled={isActing} onClick={() => runAction(() => createStripePaymentLink(id), 'Payment link created')} className="rounded-lg px-4 py-2 text-sm font-medium text-white disabled:opacity-70" style={{ background: 'linear-gradient(135deg, var(--primary), var(--primary-hover))' }}>Create Payment Link</button>
            <button type="button" disabled={isActing} onClick={() => runAction(() => markInvoicePaid(id), 'Marked as paid')} className="rounded-lg border px-4 py-2 text-sm" style={{ borderColor: 'var(--border)', color: 'var(--text-primary)', background: 'var(--bg-subtle)' }}>Mark Paid</button>
          </>
        )}
        {invoice.status === 'paid' && (
          <Badge variant="outline" className="text-[10px]" style={invoiceStatusStyles.paid}>Paid {formatDate(invoice.paidAt)}</Badge>
        )}
      </__D__>

      <InvoiceFormModal open={editOpen} onOpenChange={setEditOpen} invoice={invoice} onSuccess={(updated) => { setInvoice(updated); setEditOpen(false); }} />
"""

b = body.read_text(encoding="utf-8") + extra
b = b.replace("</__D__>", "</div>").replace("<__D__", "<div")
t = page.read_text(encoding="utf-8")
t = t.replace("      <motionLoader />\n    </motion.div>", b + "\n    </motion.div>")
t = t.replace("motionLoader", "motionLoader")
t = t.replace("motionLoader", "div")
page.write_text(t, encoding="utf-8")
print("merged")
