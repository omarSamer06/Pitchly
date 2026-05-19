// Server-side totals — never trust client-submitted subtotal or total fields
export const computeLineItemsSubtotal = (lineItems = []) =>
  lineItems.reduce((sum, item) => {
    const qty = Number(item.quantity) || 0;
    const price = Number(item.unitPrice) || 0;
    return sum + qty * price;
  }, 0);

export const computeMilestonesSubtotal = (milestones = []) =>
  milestones.reduce((sum, m) => sum + (Number(m.amount) || 0), 0);

export const applyInvoiceTotals = (invoice) => {
  let subtotal = computeLineItemsSubtotal(invoice.lineItems);

  if (invoice.type === 'milestone' && invoice.milestones?.length) {
    const milestoneTotal = computeMilestonesSubtotal(invoice.milestones);
    subtotal = subtotal > 0 ? subtotal : milestoneTotal;
  }

  invoice.subtotal = Math.round(subtotal * 100) / 100;
  invoice.tax = Number(invoice.tax) || 0;
  invoice.total = Math.round((invoice.subtotal + invoice.tax) * 100) / 100;
  return invoice;
};
