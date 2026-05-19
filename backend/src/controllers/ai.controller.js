import Campaign from '../models/Campaign.model.js';
import Deliverable from '../models/Deliverable.model.js';
import { getAgencyId } from '../utils/agency.js';
import { buildAgencyContext } from '../utils/agencyContext.js';
import { computeDeadlineRisk, getDeliverableStats } from '../utils/deadlineRisk.js';
import { findCampaignForUser } from '../utils/campaignAccess.js';
import { streamGroqToResponse } from '../utils/streamGroq.js';

const deliverableStatusCounts = (deliverables = []) => ({
  total: deliverables.length,
  approved: deliverables.filter((d) => d.status === 'approved').length,
  changes_requested: deliverables.filter((d) => d.status === 'changes_requested').length,
  in_review: deliverables.filter((d) => d.status === 'in_review').length,
  draft: deliverables.filter((d) => d.status === 'draft').length,
});

export const generatePitch = async (req, res) => {
  try {
    const { clientName, projectDescription, budget, timeline } = req.body;

    if (!clientName || !projectDescription) {
      return res.status(400).json({
        success: false,
        message: 'Client name and project description are required',
        data: null,
      });
    }

    const userPrompt = [
      `Client: ${clientName}`,
      `Project: ${projectDescription}`,
      budget ? `Budget: ${budget}` : null,
      timeline ? `Timeline: ${timeline}` : null,
      '',
      'Write a compelling agency pitch for this opportunity.',
    ]
      .filter(Boolean)
      .join('\n');

    await streamGroqToResponse(res, [
      {
        role: 'system',
        content:
          'You are an expert agency pitch writer. Write professional, persuasive agency pitches.',
      },
      { role: 'user', content: userPrompt },
    ]);
  } catch (error) {
    if (!res.headersSent) {
      return res.status(500).json({
        success: false,
        message: error.message || 'Failed to generate pitch',
        data: null,
      });
    }
    res.end();
  }
};

export const generateCopy = async (req, res) => {
  try {
    const { type, tone, topic, targetAudience, wordCount } = req.body;

    if (!type || !tone || !topic) {
      return res.status(400).json({
        success: false,
        message: 'Type, tone, and topic are required',
        data: null,
      });
    }

    const userPrompt = [
      `Content type: ${type}`,
      `Tone: ${tone}`,
      `Topic: ${topic}`,
      targetAudience ? `Target audience: ${targetAudience}` : null,
      wordCount ? `Approximate word count: ${wordCount}` : null,
      '',
      'Write the copy now.',
    ]
      .filter(Boolean)
      .join('\n');

    await streamGroqToResponse(res, [
      {
        role: 'system',
        content: 'You are an expert copywriter for marketing agencies.',
      },
      { role: 'user', content: userPrompt },
    ]);
  } catch (error) {
    if (!res.headersSent) {
      return res.status(500).json({
        success: false,
        message: error.message || 'Failed to generate copy',
        data: null,
      });
    }
    res.end();
  }
};

export const generateCampaignReport = async (req, res) => {
  try {
    const campaign = await findCampaignForUser(req.params.id, req.user);

    if (!campaign) {
      return res.status(404).json({
        success: false,
        message: 'Campaign not found',
        data: null,
      });
    }

    const populated = await Campaign.findById(campaign._id).populate('client', 'name company');
    const deliverables = await Deliverable.find({ campaign: campaign._id }).select('status title');
    const stats = getDeliverableStats(deliverables);
    const counts = deliverableStatusCounts(deliverables);
    const risk = computeDeadlineRisk(populated, deliverables);

    const userPrompt = [
      `Campaign: ${populated.title}`,
      `Client: ${populated.client?.name || 'Unknown'}`,
      `Status: ${populated.status}`,
      `Dates: ${new Date(populated.startDate).toDateString()} – ${new Date(populated.endDate).toDateString()}`,
      `Deadline risk: ${risk}`,
      '',
      'Deliverable breakdown:',
      `- Total: ${counts.total}`,
      `- Approved: ${counts.approved}`,
      `- Changes requested: ${counts.changes_requested}`,
      `- In review (pending): ${counts.in_review}`,
      `- Draft: ${counts.draft}`,
      '',
      populated.brief ? `Brief: ${populated.brief}` : null,
      '',
      'Write a clear campaign performance report with insights and recommended next steps.',
    ]
      .filter(Boolean)
      .join('\n');

    await streamGroqToResponse(res, [
      {
        role: 'system',
        content:
          'You are an expert marketing analyst writing campaign performance reports.',
      },
      { role: 'user', content: userPrompt },
    ]);
  } catch (error) {
    if (!res.headersSent) {
      return res.status(500).json({
        success: false,
        message: error.message || 'Failed to generate report',
        data: null,
      });
    }
    res.end();
  }
};

export const detectDeadlineRisk = async (req, res) => {
  try {
    const agencyId = getAgencyId(req.user);

    const campaigns = await Campaign.find({ agency: agencyId, status: 'active' })
      .populate('client', 'name')
      .sort({ endDate: 1 });

    const enriched = await Promise.all(
      campaigns.map(async (campaign) => {
        const deliverables = await Deliverable.find({ campaign: campaign._id }).select('status');
        return {
          campaign,
          risk: computeDeadlineRisk(campaign, deliverables),
          stats: getDeliverableStats(deliverables),
        };
      })
    );

    const flagged = enriched.filter((e) => ['at_risk', 'overdue'].includes(e.risk));

    if (flagged.length === 0) {
      await streamGroqToResponse(res, [
        {
          role: 'system',
          content: 'You are a project management advisor.',
        },
        {
          role: 'user',
          content:
            'No campaigns are currently at risk or overdue. Write a brief positive summary and 2-3 proactive tips to keep projects on track.',
        },
      ]);
      return;
    }

    const lines = flagged.map(
      ({ campaign, risk, stats }) =>
        `- ${campaign.title} (${campaign.client?.name}) | risk: ${risk} | ends ${new Date(campaign.endDate).toDateString()} | deliverables: ${stats.approved}/${stats.total} approved`
    );

    await streamGroqToResponse(res, [
      {
        role: 'system',
        content: 'You are a project management advisor.',
      },
      {
        role: 'user',
        content: `These campaigns need attention:\n${lines.join('\n')}\n\nProvide prioritized, actionable recommendations.`,
      },
    ]);
  } catch (error) {
    if (!res.headersSent) {
      return res.status(500).json({
        success: false,
        message: error.message || 'Failed to analyze deadline risk',
        data: null,
      });
    }
    res.end();
  }
};

export const chatWithAssistant = async (req, res) => {
  try {
    const { message, conversationHistory = [] } = req.body;

    if (!message?.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Message is required',
        data: null,
      });
    }

    const agencyId = getAgencyId(req.user);
    const agencyName = req.user.agency?.name || 'the agency';
    const context = await buildAgencyContext(agencyId);

    const historyMessages = conversationHistory
      .filter((m) => m?.role && m?.content)
      .slice(-20)
      .map((m) => ({
        role: m.role === 'assistant' ? 'assistant' : 'user',
        content: String(m.content),
      }));

    await streamGroqToResponse(res, [
      {
        role: 'system',
        content: `You are an AI assistant for a marketing agency called ${agencyName}. You have access to their business data. Answer questions about their campaigns, clients, invoices, and team. Be concise and actionable.\n\nBusiness context:\n${context}`,
      },
      ...historyMessages,
      { role: 'user', content: message.trim() },
    ]);
  } catch (error) {
    if (!res.headersSent) {
      return res.status(500).json({
        success: false,
        message: error.message || 'Failed to process chat',
        data: null,
      });
    }
    res.end();
  }
};
