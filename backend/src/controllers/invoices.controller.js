import Invoice from '../models/Invoice.model.js';
import Client from '../models/Client.model.js';
import Campaign from '../models/Campaign.model.js';
import stripe from '../config/stripe.js';
import sgMail from '../config/sendgrid.js';
import { getAgencyId } from '../utils/agency.js';
import { getClientProfileId } from '../utils/portalAccess.js';
import { applyInvoiceTotals } from '../utils/invoiceTotals.js';

const invoicePopulate = [
  { path: 'client', select: 'name email company' },
  { path: 'campaign', select: 'title' },
];

const findInvoiceForAgency = async (invoiceId, agencyId) =>
  Invoice.findOne({ _id: invoiceId, agency: agencyId });

const findInvoiceForClient = async (invoiceId, clientId) =>
  Invoice.findOne({ _id: invoiceId, client: clientId });

// Sent invoices past dueDate are treated as overdue when listed
const markOverdueInvoices = async (agencyId) => {
  const now = new Date();
  await Invoice.updateMany(
    {
      agency: agencyId,
      status: 'sent',
      dueDate: { $lt: now },
    },
    { status: 'overdue' }
  );
};

const buildCheckoutSession = async (invoice, client) => {
  if (!stripe) {
    throw new Error('Stripe is not configured');
  }

  const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
  const lineItems =
    invoice.lineItems?.length > 0
      ? invoice.lineItems.map((item) => ({
          price_data: {
            currency: 'usd',
            product_data: { name: item.description },
            unit_amount: Math.round(Number(item.unitPrice) * 100),
          },
          quantity: Math.max(1, Number(item.quantity) || 1),
        }))
      : [
          {
            price_data: {
              currency: 'usd',
              product_data: { name: invoice.invoiceNumber },
              unit_amount: Math.round(Number(invoice.total) * 100),
            },
            quantity: 1,
          },
        ];

  const session = await stripe.checkout.sessions.create({
    mode: 'payment',
    customer_email: client.email,
    line_items: lineItems,
    metadata: { invoiceId: String(invoice._id) },
    payment_intent_data: {
      metadata: { invoiceId: String(invoice._id) },
    },
    success_url: `${frontendUrl}/portal/invoices?paid=1`,
    cancel_url: `${frontendUrl}/portal/invoices`,
  });

  invoice.stripePaymentUrl = session.url;
  if (session.payment_intent) {
    invoice.stripePaymentIntentId =
      typeof session.payment_intent === 'string'
        ? session.payment_intent
        : session.payment_intent.id;
  }

  await invoice.save();
  return invoice;
};

export const createInvoice = async (req, res) => {
  try {
    const agencyId = getAgencyId(req.user);
    const {
      client: clientId,
      campaign: campaignId,
      type,
      lineItems,
      tax,
      dueDate,
      milestones,
      notes,
    } = req.body;

    if (!clientId || !type || !dueDate) {
      return res.status(400).json({
        success: false,
        message: 'Client, type, and due date are required',
        data: null,
      });
    }

    const client = await Client.findOne({ _id: clientId, agency: agencyId });
    if (!client) {
      return res.status(404).json({
        success: false,
        message: 'Client not found in your agency',
        data: null,
      });
    }

    if (campaignId) {
      const campaign = await Campaign.findOne({ _id: campaignId, agency: agencyId });
      if (!campaign) {
        return res.status(404).json({
          success: false,
          message: 'Campaign not found in your agency',
          data: null,
        });
      }
    }

    const invoice = await Invoice.create({
      agency: agencyId,
      client: clientId,
      campaign: campaignId || undefined,
      type,
      lineItems: lineItems || [],
      tax: tax ?? 0,
      dueDate,
      milestones: milestones || [],
      notes,
    });

    const populated = await Invoice.findById(invoice._id).populate(invoicePopulate);

    return res.status(201).json({
      success: true,
      message: 'Invoice created successfully',
      data: { invoice: populated },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to create invoice',
      data: null,
    });
  }
};

export const getInvoices = async (req, res) => {
  try {
    const agencyId = getAgencyId(req.user);
    await markOverdueInvoices(agencyId);

    const invoices = await Invoice.find({ agency: agencyId })
      .populate(invoicePopulate)
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      message: 'Invoices retrieved successfully',
      data: { invoices },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to retrieve invoices',
      data: null,
    });
  }
};

export const getInvoice = async (req, res) => {
  try {
    const agencyId = getAgencyId(req.user);
    await markOverdueInvoices(agencyId);

    const invoice = await findInvoiceForAgency(req.params.id, agencyId).populate(
      invoicePopulate
    );

    if (!invoice) {
      return res.status(404).json({
        success: false,
        message: 'Invoice not found',
        data: null,
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Invoice retrieved successfully',
      data: { invoice },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to retrieve invoice',
      data: null,
    });
  }
};

export const updateInvoice = async (req, res) => {
  try {
    const agencyId = getAgencyId(req.user);
    const invoice = await findInvoiceForAgency(req.params.id, agencyId);

    if (!invoice) {
      return res.status(404).json({
        success: false,
        message: 'Invoice not found',
        data: null,
      });
    }

    if (invoice.status !== 'draft') {
      return res.status(403).json({
        success: false,
        message: 'Only draft invoices can be edited',
        data: null,
      });
    }

    const {
      client: clientId,
      campaign: campaignId,
      type,
      lineItems,
      tax,
      dueDate,
      milestones,
      notes,
    } = req.body;

    if (clientId) {
      const client = await Client.findOne({ _id: clientId, agency: agencyId });
      if (!client) {
        return res.status(404).json({
          success: false,
          message: 'Client not found in your agency',
          data: null,
        });
      }
      invoice.client = clientId;
    }

    if (campaignId !== undefined) {
      if (campaignId) {
        const campaign = await Campaign.findOne({ _id: campaignId, agency: agencyId });
        if (!campaign) {
          return res.status(404).json({
            success: false,
            message: 'Campaign not found in your agency',
            data: null,
          });
        }
      }
      invoice.campaign = campaignId || undefined;
    }

    if (type !== undefined) invoice.type = type;
    if (lineItems !== undefined) invoice.lineItems = lineItems;
    if (tax !== undefined) invoice.tax = tax;
    if (dueDate !== undefined) invoice.dueDate = dueDate;
    if (milestones !== undefined) invoice.milestones = milestones;
    if (notes !== undefined) invoice.notes = notes;

    applyInvoiceTotals(invoice);
    await invoice.save();

    const populated = await Invoice.findById(invoice._id).populate(invoicePopulate);

    return res.status(200).json({
      success: true,
      message: 'Invoice updated successfully',
      data: { invoice: populated },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to update invoice',
      data: null,
    });
  }
};

export const deleteInvoice = async (req, res) => {
  try {
    const agencyId = getAgencyId(req.user);
    const invoice = await findInvoiceForAgency(req.params.id, agencyId);

    if (!invoice) {
      return res.status(404).json({
        success: false,
        message: 'Invoice not found',
        data: null,
      });
    }

    if (invoice.status !== 'draft') {
      return res.status(403).json({
        success: false,
        message: 'Only draft invoices can be deleted',
        data: null,
      });
    }

    await invoice.deleteOne();

    return res.status(200).json({
      success: true,
      message: 'Invoice deleted successfully',
      data: null,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to delete invoice',
      data: null,
    });
  }
};

export const sendInvoice = async (req, res) => {
  try {
    const agencyId = getAgencyId(req.user);
    const invoice = await findInvoiceForAgency(req.params.id, agencyId).populate(
      invoicePopulate
    );

    if (!invoice) {
      return res.status(404).json({
        success: false,
        message: 'Invoice not found',
        data: null,
      });
    }

    if (invoice.status !== 'draft') {
      return res.status(400).json({
        success: false,
        message: 'Only draft invoices can be sent',
        data: null,
      });
    }

    const client = invoice.client;
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
    const portalLink = `${frontendUrl}/portal/invoices`;

    if (process.env.SENDGRID_API_KEY && process.env.FROM_EMAIL) {
      await sgMail.send({
        to: client.email,
        from: process.env.FROM_EMAIL,
        subject: `Invoice ${invoice.invoiceNumber} from your agency`,
        text: `You have a new invoice (${invoice.invoiceNumber}) for $${invoice.total.toFixed(2)} due ${new Date(invoice.dueDate).toLocaleDateString()}.\n\nReview and pay in the client portal: ${portalLink}`,
        html: `<p>You have a new invoice <strong>${invoice.invoiceNumber}</strong> for <strong>$${invoice.total.toFixed(2)}</strong>.</p><p>Due: ${new Date(invoice.dueDate).toLocaleDateString()}</p><p><a href="${portalLink}">Open client portal to pay</a></p>`,
      });
    }

    invoice.status = 'sent';
    await invoice.save();

    const populated = await Invoice.findById(invoice._id).populate(invoicePopulate);

    return res.status(200).json({
      success: true,
      message: 'Invoice sent successfully',
      data: { invoice: populated },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to send invoice',
      data: null,
    });
  }
};

export const createStripePaymentLink = async (req, res) => {
  try {
    const agencyId = getAgencyId(req.user);
    const invoice = await findInvoiceForAgency(req.params.id, agencyId).populate(
      'client',
      'name email'
    );

    if (!invoice) {
      return res.status(404).json({
        success: false,
        message: 'Invoice not found',
        data: null,
      });
    }

    if (!['sent', 'overdue'].includes(invoice.status)) {
      return res.status(400).json({
        success: false,
        message: 'Payment links can only be created for sent or overdue invoices',
        data: null,
      });
    }

    await buildCheckoutSession(invoice, invoice.client);

    const populated = await Invoice.findById(invoice._id).populate(invoicePopulate);

    return res.status(200).json({
      success: true,
      message: 'Stripe payment link created successfully',
      data: {
        stripePaymentUrl: populated.stripePaymentUrl,
        invoice: populated,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to create Stripe payment link',
      data: null,
    });
  }
};

export const markInvoicePaid = async (req, res) => {
  try {
    const agencyId = getAgencyId(req.user);
    const invoice = await findInvoiceForAgency(req.params.id, agencyId);

    if (!invoice) {
      return res.status(404).json({
        success: false,
        message: 'Invoice not found',
        data: null,
      });
    }

    if (!['sent', 'overdue'].includes(invoice.status)) {
      return res.status(400).json({
        success: false,
        message: 'Only sent or overdue invoices can be marked paid',
        data: null,
      });
    }

    invoice.status = 'paid';
    invoice.paidAt = new Date();
    await invoice.save();

    const populated = await Invoice.findById(invoice._id).populate(invoicePopulate);

    return res.status(200).json({
      success: true,
      message: 'Invoice marked as paid',
      data: { invoice: populated },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to mark invoice paid',
      data: null,
    });
  }
};

export const stripeWebhook = async (req, res) => {
  if (!stripe || !process.env.STRIPE_WEBHOOK_SECRET) {
    return res.status(500).json({
      success: false,
      message: 'Stripe webhook is not configured',
      data: null,
    });
  }

  const signature = req.headers['stripe-signature'];

  let event;
  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (err) {
    return res.status(400).json({
      success: false,
      message: `Webhook signature verification failed: ${err.message}`,
      data: null,
    });
  }

  if (event.type === 'payment_intent.succeeded') {
    const paymentIntent = event.data.object;
    const invoiceId = paymentIntent.metadata?.invoiceId;

    let invoice = null;
    if (paymentIntent.id) {
      invoice = await Invoice.findOne({ stripePaymentIntentId: paymentIntent.id });
    }
    if (!invoice && invoiceId) {
      invoice = await Invoice.findById(invoiceId);
    }

    if (invoice && invoice.status !== 'paid') {
      invoice.status = 'paid';
      invoice.paidAt = new Date();
      if (!invoice.stripePaymentIntentId) {
        invoice.stripePaymentIntentId = paymentIntent.id;
      }
      await invoice.save();
    }
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object;
    const invoiceId = session.metadata?.invoiceId;
    if (invoiceId) {
      const invoice = await Invoice.findById(invoiceId);
      if (invoice && invoice.status !== 'paid') {
        invoice.status = 'paid';
        invoice.paidAt = new Date();
        if (session.payment_intent) {
          invoice.stripePaymentIntentId =
            typeof session.payment_intent === 'string'
              ? session.payment_intent
              : session.payment_intent;
        }
        await invoice.save();
      }
    }
  }

  return res.status(200).json({ received: true });
};

export const initiatePortalPayment = async (req, res) => {
  try {
    const clientId = getClientProfileId(req.user);
    if (!clientId) {
      return res.status(403).json({
        success: false,
        message: 'Client profile is not linked to this account',
        data: null,
      });
    }

    const invoice = await findInvoiceForClient(req.params.id, clientId).populate(
      'client',
      'name email'
    );

    if (!invoice) {
      return res.status(404).json({
        success: false,
        message: 'Invoice not found',
        data: null,
      });
    }

    if (!['sent', 'overdue'].includes(invoice.status)) {
      return res.status(400).json({
        success: false,
        message: 'This invoice is not available for payment',
        data: null,
      });
    }

    if (!invoice.stripePaymentUrl) {
      await buildCheckoutSession(invoice, invoice.client);
    }

    return res.status(200).json({
      success: true,
      message: 'Payment initiated successfully',
      data: { stripePaymentUrl: invoice.stripePaymentUrl },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to initiate payment',
      data: null,
    });
  }
};
