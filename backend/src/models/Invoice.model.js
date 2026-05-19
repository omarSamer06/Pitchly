import mongoose from 'mongoose';
import { applyInvoiceTotals } from '../utils/invoiceTotals.js';

const lineItemSchema = new mongoose.Schema(
  {
    description: { type: String, required: true, trim: true },
    quantity: { type: Number, required: true, min: 0 },
    unitPrice: { type: Number, required: true, min: 0 },
  },
  { _id: true }
);

const milestoneSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    amount: { type: Number, required: true, min: 0 },
    dueDate: { type: Date, required: true },
    paid: { type: Boolean, default: false },
  },
  { _id: true }
);

const invoiceSchema = new mongoose.Schema(
  {
    invoiceNumber: {
      type: String,
      unique: true,
      trim: true,
    },
    agency: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Agency',
      required: true,
    },
    client: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Client',
      required: true,
    },
    campaign: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Campaign',
    },
    type: {
      type: String,
      enum: ['project', 'retainer', 'milestone'],
      required: true,
    },
    status: {
      type: String,
      enum: ['draft', 'sent', 'paid', 'overdue'],
      default: 'draft',
    },
    lineItems: [lineItemSchema],
    subtotal: { type: Number, default: 0 },
    tax: { type: Number, default: 0 },
    total: { type: Number, default: 0 },
    dueDate: { type: Date, required: true },
    paidAt: { type: Date },
    stripePaymentIntentId: { type: String },
    stripePaymentUrl: { type: String },
    milestones: [milestoneSchema],
    notes: { type: String },
  },
  { timestamps: true }
);

invoiceSchema.pre('save', async function (next) {
  try {
    if (this.isNew && !this.invoiceNumber) {
      const count = await mongoose.model('Invoice').countDocuments({ agency: this.agency });
      this.invoiceNumber = `INV-${String(count + 1).padStart(3, '0')}`;
    }

    applyInvoiceTotals(this);
    next();
  } catch (err) {
    next(err);
  }
});

const Invoice = mongoose.model('Invoice', invoiceSchema);

export default Invoice;
