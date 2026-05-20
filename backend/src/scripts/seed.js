import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import Agency from '../models/Agency.model.js';
import User from '../models/User.model.js';
import Client from '../models/Client.model.js';
import Campaign from '../models/Campaign.model.js';
import Deliverable from '../models/Deliverable.model.js';
import Invoice from '../models/Invoice.model.js';

const DEMO_PASSWORD = 'Demo@1234';

const daysFromNow = (n) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  d.setHours(12, 0, 0, 0);
  return d;
};

const daysAgo = (n) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  d.setHours(12, 0, 0, 0);
  return d;
};

export const clearDB = async () => {
  await Promise.all([
    Invoice.deleteMany({}),
    Deliverable.deleteMany({}),
    Campaign.deleteMany({}),
    Client.deleteMany({}),
    User.deleteMany({}),
    Agency.deleteMany({}),
  ]);
  console.log('Database cleared');
};

export const seed = async () => {
  await clearDB();

  const agency = await Agency.create({ name: 'Pixel Studio' });

  const owner = await User.create({
    name: 'Omar',
    email: 'owner@pitchly.dev',
    password: DEMO_PASSWORD,
    role: 'owner',
    agency: agency._id,
  });

  agency.owner = owner._id;
  agency.members.push({ user: owner._id, role: 'owner', joinedAt: new Date() });

  const memberSarah = await User.create({
    name: 'Sarah Chen',
    email: 'sarah@pixelstudio.dev',
    password: DEMO_PASSWORD,
    role: 'member',
    agency: agency._id,
  });

  const memberJames = await User.create({
    name: 'James Wilson',
    email: 'james@pixelstudio.dev',
    password: DEMO_PASSWORD,
    role: 'member',
    agency: agency._id,
  });

  agency.members.push(
    { user: memberSarah._id, role: 'member', joinedAt: daysAgo(90) },
    { user: memberJames._id, role: 'member', joinedAt: daysAgo(60) }
  );
  await agency.save();

  const teamMembers = [owner, memberSarah, memberJames];

  const clientRecords = await Client.insertMany([
    {
      name: 'Alex Rivera',
      email: 'alex@northwindapparel.com',
      company: 'Northwind Apparel',
      phone: '+1 (415) 555-0142',
      agency: agency._id,
      portalAccess: true,
      notes: 'Retail brand — seasonal campaigns',
    },
    {
      name: 'Morgan Blake',
      email: 'morgan@luminahealth.io',
      company: 'Lumina Health',
      phone: '+1 (628) 555-0198',
      agency: agency._id,
      portalAccess: true,
      notes: 'B2B wellness startup',
    },
    {
      name: 'Jordan Lee',
      email: 'jordan@embercoffee.co',
      company: 'Ember Coffee Co.',
      phone: '+1 (503) 555-0167',
      agency: agency._id,
      portalAccess: false,
    },
    {
      name: 'Taylor Brooks',
      email: 'taylor@skylineventures.com',
      company: 'Skyline Ventures',
      phone: '+1 (212) 555-0133',
      agency: agency._id,
      portalAccess: false,
      notes: 'VC firm — thought leadership content',
    },
  ]);

  const portalClientUser = await User.create({
    name: clientRecords[0].name,
    email: 'client@pitchly.dev',
    password: DEMO_PASSWORD,
    role: 'client',
    agency: agency._id,
    clientProfile: clientRecords[0]._id,
  });

  console.log(`Portal client login: client@pitchly.dev / ${DEMO_PASSWORD}`);

  const campaignDefs = [
    {
      title: 'Spring Product Launch',
      client: clientRecords[0]._id,
      status: 'active',
      startDate: daysAgo(30),
      endDate: daysFromNow(45),
      brief: 'Full-funnel launch for the new performance line — hero video, paid social, and email.',
      deliverablePlan: [
        { title: 'Launch hero video', type: 'video', status: 'approved', assign: 1 },
        { title: 'Paid social ad set', type: 'social', status: 'in_review', assign: 0 },
        { title: 'Landing page copy', type: 'copy', status: 'approved', assign: 2 },
        { title: 'Email welcome series', type: 'email', status: 'draft', assign: 1 },
        { title: 'OOH billboard mockups', type: 'design', status: 'in_review', assign: 0 },
      ],
    },
    {
      title: 'Brand Refresh Q2',
      client: clientRecords[1]._id,
      status: 'active',
      startDate: daysAgo(20),
      endDate: daysFromNow(50),
      brief: 'Visual identity refresh — logo usage, templates, and brand guidelines PDF.',
      deliverablePlan: [
        { title: 'Logo system', type: 'design', status: 'approved', assign: 0 },
        { title: 'Slide deck template', type: 'design', status: 'approved', assign: 0 },
        { title: 'Brand guidelines', type: 'copy', status: 'in_review', assign: 2 },
        { title: 'Social avatar kit', type: 'social', status: 'draft', assign: 1 },
      ],
    },
    {
      title: 'Social Sprint — May',
      client: clientRecords[2]._id,
      status: 'active',
      startDate: daysAgo(14),
      endDate: daysFromNow(4),
      brief: 'Two-week Instagram + TikTok push for summer blend release.',
      deliverablePlan: [
        { title: 'Reel scripts (x5)', type: 'copy', status: 'changes_requested', assign: 1 },
        { title: 'Static post designs', type: 'design', status: 'in_review', assign: 0 },
        { title: 'TikTok edits', type: 'video', status: 'draft', assign: 2 },
        { title: 'Caption bank', type: 'copy', status: 'draft', assign: 1 },
        { title: 'Influencer brief', type: 'other', status: 'in_review', assign: 2 },
        { title: 'Stories templates', type: 'design', status: 'changes_requested', assign: 0 },
      ],
    },
    {
      title: 'Email Nurture Series',
      client: clientRecords[1]._id,
      status: 'active',
      startDate: daysAgo(10),
      endDate: daysFromNow(5),
      brief: 'Six-part nurture for trial signups — education, case study, and offer.',
      deliverablePlan: [
        { title: 'Email 1 — Welcome', type: 'email', status: 'approved', assign: 2 },
        { title: 'Email 2 — Product tour', type: 'email', status: 'in_review', assign: 2 },
        { title: 'Email 3 — Case study', type: 'email', status: 'draft', assign: 1 },
        { title: 'Email 4 — Social proof', type: 'email', status: 'draft', assign: 1 },
        { title: 'Subject line tests', type: 'copy', status: 'changes_requested', assign: 0 },
      ],
    },
    {
      title: 'Holiday Campaign 2025',
      client: clientRecords[0]._id,
      status: 'completed',
      startDate: daysAgo(180),
      endDate: daysAgo(120),
      brief: 'Black Friday / Cyber Monday creative and email program.',
      deliverablePlan: [
        { title: 'BF sale banners', type: 'design', status: 'approved', assign: 0 },
        { title: 'Promo email suite', type: 'email', status: 'approved', assign: 2 },
        { title: 'Retargeting ads', type: 'social', status: 'approved', assign: 1 },
        { title: 'Gift guide landing page', type: 'copy', status: 'approved', assign: 2 },
      ],
    },
    {
      title: 'Podcast Promo',
      client: clientRecords[3]._id,
      status: 'paused',
      startDate: daysAgo(45),
      endDate: daysFromNow(30),
      brief: 'Audiograms, quote cards, and guest outreach templates for Season 3.',
      deliverablePlan: [
        { title: 'Audiogram templates', type: 'video', status: 'draft', assign: 2 },
        { title: 'Quote card set', type: 'design', status: 'draft', assign: 0 },
        { title: 'Guest one-sheet', type: 'copy', status: 'in_review', assign: 1 },
        { title: 'LinkedIn promo posts', type: 'social', status: 'draft', assign: 1 },
      ],
    },
  ];

  const campaigns = [];
  for (const def of campaignDefs) {
    const campaign = await Campaign.create({
      title: def.title,
      description: def.brief,
      client: def.client,
      agency: agency._id,
      assignedMembers: [memberSarah._id, memberJames._id],
      status: def.status,
      startDate: def.startDate,
      endDate: def.endDate,
      brief: def.brief,
      createdBy: owner._id,
    });
    campaigns.push(campaign);

    for (const item of def.deliverablePlan) {
      const assignee = teamMembers[item.assign % teamMembers.length];
      const deliverable = await Deliverable.create({
        title: item.title,
        description: `${item.title} for ${def.title}`,
        campaign: campaign._id,
        agency: agency._id,
        assignedTo: assignee._id,
        status: item.status,
        type: item.type,
        dueDate: def.endDate,
      });

      const comments = [];
      if (item.status === 'in_review' || item.status === 'changes_requested') {
        comments.push({
          user: assignee._id,
          text: 'Ready for your review — let me know if the tone works.',
          fromClient: false,
          visibleToClient: true,
          createdAt: daysAgo(2),
        });
      }
      if (item.status === 'changes_requested') {
        comments.push({
          user: portalClientUser._id,
          text: 'Can we make the CTA more direct and shorten the headline?',
          fromClient: true,
          visibleToClient: true,
          createdAt: daysAgo(1),
        });
        comments.push({
          user: owner._id,
          text: 'Internal: client prefers bold sans-serif — avoid script fonts.',
          fromClient: false,
          visibleToClient: false,
          createdAt: daysAgo(1),
        });
      }
      if (item.status === 'approved') {
        comments.push({
          user: portalClientUser._id,
          text: 'Approved — great work on this one.',
          fromClient: true,
          visibleToClient: true,
          createdAt: daysAgo(5),
        });
      }

      if (comments.length) {
        deliverable.comments = comments;
        await deliverable.save();
      }
    }
  }

  const invoiceDefs = [
    {
      client: clientRecords[0]._id,
      campaign: campaigns[0]._id,
      status: 'paid',
      paidAt: daysAgo(45),
      dueDate: daysAgo(50),
      lineItems: [
        { description: 'Launch strategy & creative direction', quantity: 1, unitPrice: 3500 },
        { description: 'Video production', quantity: 1, unitPrice: 4200 },
      ],
      tax: 0,
    },
    {
      client: clientRecords[1]._id,
      campaign: campaigns[1]._id,
      status: 'paid',
      paidAt: daysAgo(20),
      dueDate: daysAgo(25),
      lineItems: [{ description: 'Brand identity package', quantity: 1, unitPrice: 6800 }],
      tax: 0,
    },
    {
      client: clientRecords[0]._id,
      campaign: campaigns[4]._id,
      status: 'paid',
      paidAt: daysAgo(100),
      dueDate: daysAgo(110),
      lineItems: [{ description: 'Holiday campaign retainer', quantity: 1, unitPrice: 9500 }],
      tax: 0,
    },
    {
      client: clientRecords[2]._id,
      campaign: campaigns[2]._id,
      status: 'sent',
      dueDate: daysFromNow(14),
      lineItems: [
        { description: 'Social sprint — creative', quantity: 1, unitPrice: 2800 },
        { description: 'Paid media setup', quantity: 1, unitPrice: 900 },
      ],
      tax: 0,
    },
    {
      client: clientRecords[1]._id,
      campaign: campaigns[3]._id,
      status: 'sent',
      dueDate: daysFromNow(21),
      lineItems: [{ description: 'Email nurture copy & design', quantity: 1, unitPrice: 3200 }],
      tax: 0,
    },
    {
      client: clientRecords[3]._id,
      campaign: campaigns[5]._id,
      status: 'overdue',
      dueDate: daysAgo(10),
      lineItems: [{ description: 'Podcast promo package', quantity: 1, unitPrice: 2400 }],
      tax: 0,
    },
    {
      client: clientRecords[2]._id,
      status: 'overdue',
      dueDate: daysAgo(5),
      lineItems: [{ description: 'Q1 social retainer balance', quantity: 1, unitPrice: 1500 }],
      tax: 0,
    },
    {
      client: clientRecords[3]._id,
      status: 'draft',
      dueDate: daysFromNow(30),
      lineItems: [{ description: 'Season 3 promo — phase 2', quantity: 1, unitPrice: 3100 }],
      tax: 0,
    },
  ];

  for (const inv of invoiceDefs) {
    await Invoice.create({
      agency: agency._id,
      client: inv.client,
      campaign: inv.campaign,
      type: 'project',
      status: inv.status,
      lineItems: inv.lineItems,
      tax: inv.tax ?? 0,
      dueDate: inv.dueDate,
      paidAt: inv.paidAt,
      notes: 'Demo invoice — generated by seed script',
    });
  }

  console.log('\nSeed complete — Pixel Studio demo data ready');
  console.log(`Owner login: owner@pitchly.dev / ${DEMO_PASSWORD}`);
  console.log(`Team: sarah@pixelstudio.dev, james@pixelstudio.dev / ${DEMO_PASSWORD}`);
};

const run = async () => {
  try {
    await connectDB();
    await seed();
    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error('Seed failed:', err);
    process.exit(1);
  }
};

run();
