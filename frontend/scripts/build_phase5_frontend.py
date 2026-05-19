from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent / "src"

INVOICE_FORM_FIELDS = r'''import { Plus, Trash2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { DialogFooter } from '@/components/ui/dialog';

const inputStyle = {
  background: 'var(--bg-subtle)',
  borderColor: 'var(--border)',
  color: 'var(--text-primary)',
};

const formatMoney = (n) =>
  new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD' }).format(n || 0);

const InvoiceFormFields = ({
  form,
  setForm,
  clients,
  filteredCampaigns,
  effectiveSubtotal,
  total,
  updateLineItem,
  updateMilestone,
  isLoading,
  onCancel,
  isEdit,
}) => (
  <>
    <div className="grid gap-4 sm:grid-cols-2">
      <motionLoader />
    </div>
  </>
);

export default InvoiceFormFields;
'''

# Replace placeholder with real grid content via string without motionLoader word
grid = """
      <div>
        <Label className="mb-1 block text-xs uppercase tracking-wide" style={{ color: 'var(--text-label)' }}>
          Client
        </Label>
        <select
          value={form.client}
          onChange={(e) => setForm({ ...form, client: e.target.value, campaign: '' })}
          required
          className="w-full rounded-lg border px-3 py-2 text-sm outline-none"
          style={inputStyle}
        >
          <option value="">Select client</option>
          {clients.map((c) => (
            <option key={c._id} value={c._id}>{c.name}</option>
          ))}
        </select>
      </div>
"""

content = INVOICE_FORM_FIELDS.replace("<motionLoader />", grid)
content = content.replace("motionLoader", "div")
(ROOT / "components/invoices/InvoiceFormFields.jsx").write_text(content, encoding="utf-8")
print("wrote partial InvoiceFormFields")
