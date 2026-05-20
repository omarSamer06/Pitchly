import { Plus, Trash2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { DialogFooter } from '@/components/ui/dialog';
import LoadingButton from '@/components/ui/LoadingButton';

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
            <option key={c._id} value={c._id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <Label className="mb-1 block text-xs uppercase tracking-wide" style={{ color: 'var(--text-label)' }}>
          Campaign (optional)
        </Label>
        <select
          value={form.campaign}
          onChange={(e) => setForm({ ...form, campaign: e.target.value })}
          className="w-full rounded-lg border px-3 py-2 text-sm outline-none"
          style={inputStyle}
        >
          <option value="">No campaign</option>
          {filteredCampaigns.map((c) => (
            <option key={c._id} value={c._id}>
              {c.title}
            </option>
          ))}
        </select>
      </div>

      <div>
        <Label className="mb-1 block text-xs uppercase tracking-wide" style={{ color: 'var(--text-label)' }}>
          Type
        </Label>
        <select
          value={form.type}
          onChange={(e) => setForm({ ...form, type: e.target.value })}
          className="w-full rounded-lg border px-3 py-2 text-sm outline-none"
          style={inputStyle}
        >
          <option value="project">Project</option>
          <option value="retainer">Retainer</option>
          <option value="milestone">Milestone</option>
        </select>
      </div>

      <div>
        <Label className="mb-1 block text-xs uppercase tracking-wide" style={{ color: 'var(--text-label)' }}>
          Due Date
        </Label>
        <Input
          type="date"
          value={form.dueDate}
          onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
          required
          className="rounded-lg"
          style={inputStyle}
        />
      </div>
    </div>

    <div>
      <div className="mb-2 flex items-center justify-between">
        <Label className="text-xs uppercase tracking-wide" style={{ color: 'var(--text-label)' }}>
          Line Items
        </Label>
        <button
          type="button"
          onClick={() => setForm((p) => ({ ...p, lineItems: [...p.lineItems, { description: '', quantity: 1, unitPrice: 0 }] }))}
          className="inline-flex items-center gap-1 text-xs"
          style={{ color: 'var(--primary)' }}
        >
          <Plus size={14} /> Add row
        </button>
      </div>
      <div className="space-y-2 rounded-xl p-3" style={{ background: 'var(--bg-subtle)' }}>
        {form.lineItems.map((item, index) => (
          <div key={index} className="grid grid-cols-12 items-end gap-2">
            <div className="col-span-5">
              <Input placeholder="Description" value={item.description} onChange={(e) => updateLineItem(index, 'description', e.target.value)} className="rounded-lg text-sm" style={inputStyle} />
            </div>
            <div className="col-span-2">
              <Input type="number" min="0" placeholder="Qty" value={item.quantity} onChange={(e) => updateLineItem(index, 'quantity', e.target.value)} className="rounded-lg text-sm" style={inputStyle} />
            </div>
            <div className="col-span-2">
              <Input type="number" min="0" step="0.01" placeholder="Price" value={item.unitPrice} onChange={(e) => updateLineItem(index, 'unitPrice', e.target.value)} className="rounded-lg text-sm" style={inputStyle} />
            </div>
            <div className="col-span-2 text-right text-sm" style={{ color: 'var(--text-muted)' }}>
              {formatMoney((Number(item.quantity) || 0) * (Number(item.unitPrice) || 0))}
            </div>
            <div className="col-span-1 flex justify-end">
              <button type="button" onClick={() => setForm((p) => ({ ...p, lineItems: p.lineItems.filter((_, i) => i !== index) }))} className="rounded p-1" style={{ color: 'var(--danger)' }}>
                <Trash2 size={14} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>

    {form.type === 'milestone' && (
      <div>
        <div className="mb-2 flex items-center justify-between">
          <Label className="text-xs uppercase tracking-wide" style={{ color: 'var(--text-label)' }}>
            Milestones
          </Label>
          <button
            type="button"
            onClick={() =>
              setForm((p) => ({
                ...p,
                milestones: [...p.milestones, { title: '', amount: 0, dueDate: '' }],
              }))
            }
            className="inline-flex items-center gap-1 text-xs"
            style={{ color: 'var(--primary)' }}
          >
            <Plus size={14} /> Add milestone
          </button>
        </div>
        <div className="space-y-2 rounded-xl p-3" style={{ background: 'var(--bg-subtle)' }}>
          {form.milestones.map((m, index) => (
          <div key={index} className="grid grid-cols-12 items-end gap-2">
            <div className="col-span-5">
              <Input placeholder="Title" value={m.title} onChange={(e) => updateMilestone(index, 'title', e.target.value)} className="rounded-lg text-sm" style={inputStyle} />
            </div>
            <div className="col-span-3">
              <Input type="number" min="0" step="0.01" placeholder="Amount" value={m.amount} onChange={(e) => updateMilestone(index, 'amount', e.target.value)} className="rounded-lg text-sm" style={inputStyle} />
            </div>
            <div className="col-span-3">
              <Input type="date" value={m.dueDate} onChange={(e) => updateMilestone(index, 'dueDate', e.target.value)} className="rounded-lg text-sm" style={inputStyle} />
            </div>
            <div className="col-span-1 flex justify-end">
              <button type="button" onClick={() => setForm((p) => ({ ...p, milestones: p.milestones.filter((_, i) => i !== index) }))} className="rounded p-1" style={{ color: 'var(--danger)' }}>
                <Trash2 size={14} />
              </button>
            </div>
          </div>
          ))}
        </div>
      </div>
    )}

    <div className="rounded-xl p-4" style={{ background: 'var(--bg-subtle)' }}>
      <div className="flex justify-between text-sm" style={{ color: 'var(--text-muted)' }}>
        <span>Subtotal</span>
        <span>{formatMoney(effectiveSubtotal)}</span>
      </div>
      <div className="mt-3">
        <Label className="mb-1 block text-xs uppercase tracking-wide" style={{ color: 'var(--text-label)' }}>
          Tax
        </Label>
        <Input
          type="number"
          min="0"
          step="0.01"
          value={form.tax}
          onChange={(e) => setForm({ ...form, tax: e.target.value })}
          className="rounded-lg"
          style={inputStyle}
        />
      </div>
      <div className="mt-3 flex justify-between text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
        <span>Total</span>
        <span>{formatMoney(total)}</span>
      </div>
    </div>

    <div>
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

    <DialogFooter className="gap-2 sm:justify-end">
      <button type="button" onClick={onCancel} className="rounded-lg border px-4 py-2 text-sm" style={{ borderColor: 'var(--border)', color: 'var(--text-muted)', background: 'var(--bg-subtle)' }}>
        Cancel
      </button>
      <LoadingButton
        type="submit"
        isLoading={isLoading}
        className="rounded-lg px-4 py-2 text-sm font-medium text-white"
        style={{ background: 'linear-gradient(135deg, var(--primary), var(--primary-hover))' }}
      >
        {isEdit ? 'Update' : 'Create'}
      </LoadingButton>
    </DialogFooter>
  </>
);

export default InvoiceFormFields;
