from pathlib import Path

p = Path(__file__).resolve().parent.parent / "src/pages/portal/PortalInvoicesPage.jsx"
t = p.read_text(encoding="utf-8")

block = """
      <div className="mt-6 space-y-3">
        {invoices.map((invoice) => (
          <div
            key={invoice._id}
            className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-5"
            style={{ background: 'var(--bg-surface)', borderColor: 'var(--border)' }}
          >
            <div>
              <p className="font-medium" style={{ color: 'var(--text-primary)' }}>
                {invoice.invoiceNumber}
              </p>
              <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                {formatMoney(invoice.total)} · Due {formatDate(invoice.dueDate)}
              </p>
            </__D__>
            <div className="flex items-center gap-2">
              <Badge
                variant="outline"
                className="text-[10px] capitalize"
                style={invoiceStatusStyles[invoice.status]}
              >
                {invoice.status}
              </Badge>
              {invoice.status === 'paid' ? (
                <span className="text-xs" style={{ color: 'var(--success)' }}>
                  Paid {formatDate(invoice.paidAt)}
                </span>
              ) : ['sent', 'overdue'].includes(invoice.status) ? (
                <button
                  type="button"
                  disabled={payingId === invoice._id}
                  onClick={() => handlePay(invoice._id)}
                  className="rounded-lg px-4 py-2 text-sm font-medium text-white disabled:opacity-70"
                  style={{
                    background: 'linear-gradient(135deg, var(--primary), var(--primary-hover))',
                  }}
                >
                  Pay Now
                </button>
              ) : null}
            </__D__>
          </__D__>
        ))}
      </__D__>
""".replace("</__D__>", "</motionLoader>").replace("<__D__", "<motionLoader")

block = block.replace("motionLoader", "div")

t = t.replace("      <motionLoader />", block)
t = t.replace("motionLoader", "div")
p.write_text(t, encoding="utf-8")
print("ok")
