import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import AIChat from '@/components/ai/AIChat';
import StreamingOutput from '@/components/ai/StreamingOutput';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useStreamingAI } from '@/hooks/useStreamingAI';
import { getCampaigns } from '@/services/campaignService';

const inputStyle = {
  background: 'var(--bg-subtle)',
  borderColor: 'var(--border)',
  color: 'var(--text-primary)',
};

const cardStyle = {
  background: 'var(--bg-surface)',
  border: '0.5px solid var(--border)',
};

const AIAssistantPage = () => {
  const pitch = useStreamingAI();
  const copy = useStreamingAI();
  const report = useStreamingAI();
  const risk = useStreamingAI();

  const [campaigns, setCampaigns] = useState([]);
  const [pitchForm, setPitchForm] = useState({
    clientName: '',
    projectDescription: '',
    budget: '',
    timeline: '',
  });
  const [copyForm, setCopyForm] = useState({
    type: 'social',
    tone: 'professional',
    topic: '',
    targetAudience: '',
    wordCount: '',
  });
  const [campaignId, setCampaignId] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const res = await getCampaigns();
        setCampaigns(res.data.campaigns || []);
      } catch {
        toast.error('Failed to load campaigns');
      }
    };
    load();
  }, []);

  const primaryBtn =
    'rounded-lg px-4 py-2 text-sm font-medium text-white disabled:opacity-70';

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
    >
      <div className="mb-8">
        <h1 className="text-2xl font-semibold" style={{ color: 'var(--text-primary)' }}>
          AI Assistant
        </h1>
        <p className="mt-1 text-sm" style={{ color: 'var(--text-label)' }}>
          Knows your campaigns, clients and invoices
        </p>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr_400px]">
        <div className="space-y-5">
          <div className="rounded-2xl p-5" style={cardStyle}>
            <h2 className="mb-4 font-medium" style={{ color: 'var(--text-primary)' }}>Pitch Writer</h2>
            <div className="space-y-3">
              <div>
                <Label className="mb-1 block text-xs uppercase tracking-wide" style={{ color: 'var(--text-label)' }}>Client Name</Label>
                <Input value={pitchForm.clientName} onChange={(e) => setPitchForm({ ...pitchForm, clientName: e.target.value })} className="rounded-lg" style={inputStyle} />
              </div>
              <div>
                <Label className="mb-1 block text-xs uppercase tracking-wide" style={{ color: 'var(--text-label)' }}>Project Description</Label>
                <textarea value={pitchForm.projectDescription} onChange={(e) => setPitchForm({ ...pitchForm, projectDescription: e.target.value })} rows={3} className="w-full resize-none rounded-lg border px-3 py-2 text-sm outline-none" style={inputStyle} />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                  <Label className="mb-1 block text-xs uppercase tracking-wide" style={{ color: 'var(--text-label)' }}>Budget (optional)</Label>
                  <Input value={pitchForm.budget} onChange={(e) => setPitchForm({ ...pitchForm, budget: e.target.value })} className="rounded-lg" style={inputStyle} />
                </div>
                <div>
                  <Label className="mb-1 block text-xs uppercase tracking-wide" style={{ color: 'var(--text-label)' }}>Timeline (optional)</Label>
                  <Input value={pitchForm.timeline} onChange={(e) => setPitchForm({ ...pitchForm, timeline: e.target.value })} className="rounded-lg" style={inputStyle} />
                </div>
              </div>
              <button type="button" disabled={pitch.isStreaming} onClick={() => pitch.startStream('/ai/pitch', pitchForm)} className={primaryBtn} style={{ background: 'linear-gradient(135deg, var(--primary), var(--primary-hover))' }}>Generate Pitch</button>
            </div>
            <StreamingOutput output={pitch.output} isStreaming={pitch.isStreaming} />
            {pitch.error && <p className="mt-2 text-xs" style={{ color: 'var(--danger)' }}>{pitch.error}</p>}
          </div>

          <div className="rounded-2xl p-5" style={cardStyle}>
            <h2 className="mb-4 font-medium" style={{ color: 'var(--text-primary)' }}>Copy Generator</h2>
            <div className="space-y-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <Label className="mb-1 block text-xs uppercase tracking-wide" style={{ color: 'var(--text-label)' }}>Type</Label>
                  <select value={copyForm.type} onChange={(e) => setCopyForm({ ...copyForm, type: e.target.value })} className="w-full rounded-lg border px-3 py-2 text-sm outline-none" style={inputStyle}>
                    <option value="ad">Ad</option>
                    <option value="social">Social</option>
                    <option value="email">Email</option>
                    <option value="blog">Blog</option>
                  </select>
                </div>
                <div>
                  <Label className="mb-1 block text-xs uppercase tracking-wide" style={{ color: 'var(--text-label)' }}>Tone</Label>
                  <select value={copyForm.tone} onChange={(e) => setCopyForm({ ...copyForm, tone: e.target.value })} className="w-full rounded-lg border px-3 py-2 text-sm outline-none" style={inputStyle}>
                    <option value="professional">Professional</option>
                    <option value="casual">Casual</option>
                    <option value="persuasive">Persuasive</option>
                    <option value="funny">Funny</option>
                  </select>
                </div>
              </div>
              <div>
                <Label className="mb-1 block text-xs uppercase tracking-wide" style={{ color: 'var(--text-label)' }}>Topic</Label>
                <Input value={copyForm.topic} onChange={(e) => setCopyForm({ ...copyForm, topic: e.target.value })} className="rounded-lg" style={inputStyle} />
              </div>
              <div>
                <Label className="mb-1 block text-xs uppercase tracking-wide" style={{ color: 'var(--text-label)' }}>Target Audience (optional)</Label>
                <Input value={copyForm.targetAudience} onChange={(e) => setCopyForm({ ...copyForm, targetAudience: e.target.value })} className="rounded-lg" style={inputStyle} />
              </div>
              <div>
                <Label className="mb-1 block text-xs uppercase tracking-wide" style={{ color: 'var(--text-label)' }}>Word Count (optional)</Label>
                <Input value={copyForm.wordCount} onChange={(e) => setCopyForm({ ...copyForm, wordCount: e.target.value })} className="rounded-lg" style={inputStyle} />
              </div>
              <button type="button" disabled={copy.isStreaming} onClick={() => copy.startStream('/ai/copy', copyForm)} className={primaryBtn} style={{ background: 'linear-gradient(135deg, var(--primary), var(--primary-hover))' }}>Generate Copy</button>
            </div>
            <StreamingOutput output={copy.output} isStreaming={copy.isStreaming} />
            {copy.error && <p className="mt-2 text-xs" style={{ color: 'var(--danger)' }}>{copy.error}</p>}
          </div>

          <div className="rounded-2xl p-5" style={cardStyle}>
            <h2 className="mb-4 font-medium" style={{ color: 'var(--text-primary)' }}>Campaign Report</h2>
            <div className="space-y-3">

              <div>
                <Label className="mb-1 block text-xs uppercase tracking-wide" style={{ color: 'var(--text-label)' }}>Campaign</Label>
                <select value={campaignId} onChange={(e) => setCampaignId(e.target.value)} className="w-full rounded-lg border px-3 py-2 text-sm outline-none" style={inputStyle}>
                  <option value="">Select campaign</option>
                  {campaigns.map((c) => (
                    <option key={c._id} value={c._id}>{c.title}</option>
                  ))}
                </select>
              </div>
              <button type="button" disabled={report.isStreaming || !campaignId} onClick={() => report.startStream(`/ai/report/${campaignId}`, {})} className={primaryBtn} style={{ background: 'linear-gradient(135deg, var(--primary), var(--primary-hover))' }}>Generate Report</button>

            </div>
            <StreamingOutput output={report.output} isStreaming={report.isStreaming} />
            {report.error && <p className="mt-2 text-xs" style={{ color: 'var(--danger)' }}>{report.error}</p>}
          </div>

          <div className="rounded-2xl p-5" style={cardStyle}>
            <h2 className="mb-4 font-medium" style={{ color: 'var(--text-primary)' }}>Deadline Risk Advisor</h2>
            <p className="mb-3 text-sm" style={{ color: 'var(--text-muted)' }}>Analyzes live agency campaigns for at-risk and overdue deadlines.</p>
            <button type="button" disabled={risk.isStreaming} onClick={() => risk.startStream('/ai/risk', {}, 'GET')} className={primaryBtn} style={{ background: 'linear-gradient(135deg, var(--primary), var(--primary-hover))' }}>Analyze Risk</button>
            <StreamingOutput output={risk.output} isStreaming={risk.isStreaming} warningTint={Boolean(risk.output && /at risk|overdue/i.test(risk.output))} />
            {risk.error && <p className="mt-2 text-xs" style={{ color: 'var(--danger)' }}>{risk.error}</p>}
          </div>
        </div>

        <div className="xl:sticky xl:top-6 xl:self-start">
          <AIChat />
        </div>
      </div>
    </motion.div>
  );
};

export default AIAssistantPage;
