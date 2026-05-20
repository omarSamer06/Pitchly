import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useInView } from 'framer-motion';
import {
  AlertTriangle,
  BarChart3,
  Briefcase,
  Building2,
  Check,
  CheckSquare,
  CreditCard,
  ExternalLink,
  FileText,
  Megaphone,
  MessageSquare,
  PenLine,
  Receipt,
  Sparkles,
  UserCheck,
  UserPlus,
  Users,
  X,
} from 'lucide-react';

const HERO_IMG =
  'https://images.unsplash.com/photo-1497366216548-37526070297c?w=1400&q=80';
const IMG_TEAM =
  'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=800&q=80';
const IMG_WORKSPACE =
  'https://images.unsplash.com/photo-1497366811353-6870744d04b2?w=800&q=80';
const IMG_CAMPAIGN =
  'https://images.unsplash.com/photo-1542744173-8e7e53415bb0?w=800&q=80';
const IMG_AI =
  'https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d?w=800&q=80';

const PITCH_SAMPLE =
  'Pitchly proposes a unified Q4 brand refresh for Acme Corp — spanning paid social, email nurture, and hero creative. We will deliver on-brand assets in three sprints, with client approvals in your portal and milestone billing via Stripe. Timeline: 8 weeks. Expected outcome: +25% engagement on core channels.';

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.07 } },
};

const heroStagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1 } },
};

const heroChild = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

const primaryBtn =
  'rounded-lg px-5 py-2.5 text-sm font-medium text-white transition-opacity hover:opacity-90';
const primaryStyle = {
  background: 'linear-gradient(135deg, var(--primary), var(--primary-hover))',
};
const secondaryBtn =
  'rounded-lg border px-5 py-2.5 text-sm font-medium transition-colors';
const secondaryStyle = {
  borderColor: 'var(--border)',
  background: 'var(--bg-subtle)',
  color: 'var(--text-primary)',
};

const LandingNavbar = () => (
  <motion.header
    initial={{ opacity: 0, y: -16 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.5 }}
    className="fixed top-0 right-0 left-0 z-50 border-b px-6 py-4 lg:px-10"
    style={{
      background: 'rgba(10, 10, 10, 0.85)',
      backdropFilter: 'blur(14px)',
      borderColor: 'var(--border)',
      borderWidth: '0.5px',
    }}
  >
    <div className="mx-auto flex max-w-6xl items-center justify-between gap-6">
      <Link to="/" className="flex items-center gap-2.5">
        <span
          className="h-2.5 w-2.5 rounded-full"
          style={{ background: 'var(--primary)', boxShadow: '0 0 8px var(--primary)' }}
        />
        <span className="font-medium" style={{ color: 'var(--text-primary)' }}>
          Pitchly
        </span>
      </Link>
      <nav className="hidden items-center gap-8 md:flex">
        {[
          { label: 'Features', href: '#features' },
          { label: 'How it works', href: '#how-it-works' },
          { label: 'For clients', href: '#for-clients' },
        ].map((item) => (
          <a
            key={item.href}
            href={item.href}
            className="text-sm transition-colors"
            style={{ color: 'var(--text-label)' }}
            onMouseEnter={(e) => {
              e.currentTarget.style.color = 'var(--text-primary)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.color = 'var(--text-label)';
            }}
          >
            {item.label}
          </a>
        ))}
      </nav>
      <div className="flex items-center gap-3">
        <Link to="/login" className={secondaryBtn} style={secondaryStyle}>
          Sign in
        </Link>
        <Link to="/register" className={primaryBtn} style={primaryStyle}>
          Get started
        </Link>
      </div>
    </div>
  </motion.header>
);

const HeroSection = () => (
  <section className="relative flex min-h-screen items-center px-6 pt-24 pb-16 lg:px-10">
    <div className="mx-auto grid w-full max-w-6xl gap-12 lg:grid-cols-2 lg:items-center">
      <motion.div
        variants={heroStagger}
        initial="hidden"
        animate="visible"
        className="flex flex-col"
      >
        <motion.span
          variants={heroChild}
          className="mb-6 inline-flex w-fit items-center rounded-full border px-3 py-1 text-xs font-medium"
          style={{
            borderColor: 'var(--primary-subtle-border)',
            background: 'var(--primary-subtle)',
            color: 'var(--primary)',
          }}
        >
          Agency management, reimagined
        </motion.span>
        <motion.h1
          variants={heroChild}
          className="font-medium leading-[1.15]"
          style={{
            fontSize: 'clamp(36px, 5vw, 56px)',
            color: 'var(--text-primary)',
          }}
        >
          Run your agency.
          <br />
          From pitch to
          <br />
          <span style={{ color: 'var(--primary)' }}>payment.</span>
        </motion.h1>
        <motion.p
          variants={heroChild}
          className="mt-6 max-w-[460px] text-[17px] leading-[1.7]"
          style={{ color: 'var(--text-muted)' }}
        >
          Pitchly brings your campaigns, clients, deliverables, invoices and AI tools into one
          workspace — so your agency runs itself.
        </motion.p>
        <motion.div variants={heroChild} className="mt-8 flex flex-wrap gap-3">
          <Link to="/register" className={primaryBtn} style={primaryStyle}>
            Start for free →
          </Link>
          <a href="#features" className={secondaryBtn} style={secondaryStyle}>
            View demo
          </a>
        </motion.div>
        <motion.p
          variants={heroChild}
          className="mt-8 text-sm"
          style={{ color: 'var(--text-label)' }}
        >
          5 AI features · 3 user roles · 1 workspace
        </motion.p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, x: 40 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.7 }}
        className="relative min-h-[420px] overflow-hidden rounded-2xl lg:min-h-[520px]"
      >
        <img
          src={HERO_IMG}
          alt="Creative studio workspace"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(135deg, rgba(0,0,0,0.4), rgba(10,10,10,0.2))',
          }}
        />
        <motion.div
          animate={{ y: [0, -8, 0] }}
          transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute right-6 bottom-6 left-6 rounded-xl border p-4"
          style={{
            backdropFilter: 'blur(12px)',
            background: 'rgba(10, 10, 10, 0.6)',
            borderColor: 'rgba(255, 255, 255, 0.08)',
          }}
        >
          <p className="font-medium" style={{ color: 'var(--text-primary)' }}>
            Q4 Brand Refresh
          </p>
          <div
            className="mt-3 h-1.5 overflow-hidden rounded-full"
            style={{ background: 'var(--border)' }}
          >
            <div
              className="h-full w-[60%] rounded-full"
              style={{
                background: 'linear-gradient(90deg, var(--primary), var(--primary-hover))',
              }}
            />
          </div>
          <p className="mt-2 text-xs" style={{ color: 'var(--text-muted)' }}>
            6 of 10 deliverables approved
          </p>
          <span
            className="mt-2 inline-block rounded-full border px-2 py-0.5 text-[10px]"
            style={{
              borderColor: 'var(--warning-border)',
              background: 'var(--warning-bg)',
              color: 'var(--warning)',
            }}
          >
            At risk
          </span>
        </motion.div>
      </motion.div>
    </div>
  </section>
);

const PROBLEMS = [
  'Proposals sent over WhatsApp',
  'Contracts lost in email threads',
  'Clients chasing you for updates',
  'Invoices tracked in spreadsheets',
  'No visibility on what\'s overdue',
  'Team tasks scattered across tools',
];

const SOLUTIONS = [
  'AI writes your pitch in 30 seconds',
  'Contracts signed in the client portal',
  'Clients see live campaign progress',
  'Invoices paid online via Stripe',
  'Deadline risk flagged automatically',
  'Team assignments on one kanban board',
];

const ProblemSolutionSection = () => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, amount: 0.2 });

  return (
    <section
      ref={ref}
      className="px-6 py-20 lg:px-10"
      style={{ background: 'var(--bg-surface)' }}
    >
      <div className="mx-auto grid max-w-6xl gap-6 md:grid-cols-2">
        <motion.div
          initial={{ opacity: 0, x: -40 }}
          animate={isInView ? { opacity: 1, x: 0 } : {}}
          transition={{ duration: 0.5 }}
          className="rounded-2xl border p-6"
          style={{ background: 'var(--bg-subtle)', borderColor: 'var(--border)' }}
        >
          <p className="mb-4 text-sm font-medium" style={{ color: 'var(--text-muted)' }}>
            ❌ The old way
          </p>
          <ul className="space-y-3">
            {PROBLEMS.map((item) => (
              <li key={item} className="flex items-start gap-2 text-sm" style={{ color: 'var(--text-muted)' }}>
                <X size={16} className="mt-0.5 shrink-0" style={{ color: 'var(--danger)' }} />
                <span className="line-through">{item}</span>
              </li>
            ))}
          </ul>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, x: 40 }}
          animate={isInView ? { opacity: 1, x: 0 } : {}}
          transition={{ duration: 0.5 }}
          className="rounded-2xl border p-6"
          style={{
            background: 'var(--primary-subtle)',
            borderColor: 'var(--primary-subtle-border)',
          }}
        >
          <p className="mb-4 text-sm font-medium" style={{ color: 'var(--primary)' }}>
            ✓ The Pitchly way
          </p>
          <ul className="space-y-3">
            {SOLUTIONS.map((item) => (
              <li key={item} className="flex items-start gap-2 text-sm" style={{ color: 'var(--text-primary)' }}>
                <Check size={16} className="mt-0.5 shrink-0" style={{ color: 'var(--primary)' }} />
                {item}
              </li>
            ))}
          </ul>
        </motion.div>
      </div>
    </section>
  );
};

const FEATURES = [
  {
    title: 'Campaign Management',
    image: IMG_CAMPAIGN,
    icon: Megaphone,
    desc: 'Track every campaign from brief to delivery with kanban boards, deadlines, and team assignments.',
  },
  {
    title: 'Client Portal',
    image: IMG_WORKSPACE,
    icon: ExternalLink,
    desc: 'Give clients their own private portal to review deliverables, leave feedback, and pay invoices.',
  },
  {
    title: 'Invoicing & Payments',
    image: IMG_TEAM,
    icon: Receipt,
    desc: 'Generate project, retainer or milestone invoices. Clients pay online via Stripe in one click.',
  },
  {
    title: 'Team Management',
    image: HERO_IMG,
    icon: Users,
    desc: 'Invite team members, assign them to campaigns, and track workload across your entire agency.',
  },
  {
    title: 'AI Assistant',
    image: IMG_AI,
    icon: Sparkles,
    desc: 'AI writes pitches, generates copy, reports on campaigns and answers questions about your business.',
  },
  {
    title: 'Analytics Dashboard',
    image: IMG_CAMPAIGN,
    icon: BarChart3,
    desc: 'Revenue charts, at-risk campaign alerts, team workload and activity feed — all in one view.',
  },
];

const FeatureCard = ({ feature }) => {
  const Icon = feature.icon;
  return (
    <motion.article
      variants={fadeUp}
      className="group overflow-hidden rounded-2xl border transition-all duration-300"
      style={{
        background: 'var(--bg-surface)',
        borderColor: 'var(--border)',
      }}
      whileHover={{
        y: -4,
        borderColor: 'var(--primary-subtle-border)',
        boxShadow: '0 8px 32px rgba(16, 185, 129, 0.08)',
      }}
    >
      <div className="relative h-40 overflow-hidden">
        <img
          src={feature.image}
          alt=""
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div
          className="absolute inset-0"
          style={{ background: 'linear-gradient(180deg, transparent, rgba(0,0,0,0.5))' }}
        />
      </div>
      <div className="p-5">
        <div
          className="mb-3 inline-flex rounded-lg p-2"
          style={{ background: 'var(--primary-subtle)', color: 'var(--primary)' }}
        >
          <Icon size={18} />
        </div>
        <h3 className="font-medium" style={{ color: 'var(--text-primary)' }}>
          {feature.title}
        </h3>
        <p className="mt-2 text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>
          {feature.desc}
        </p>
      </div>
    </motion.article>
  );
};

const FeaturesSection = () => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, amount: 0.1 });

  return (
    <section id="features" ref={ref} className="px-6 py-20 lg:px-10">
      <div className="mx-auto max-w-6xl">
        <motion.div
          initial="hidden"
          animate={isInView ? 'visible' : 'hidden'}
          variants={fadeUp}
          className="mb-12 text-center"
        >
          <p
            className="text-xs font-medium uppercase tracking-wide"
            style={{ color: 'var(--primary)' }}
          >
            Everything you need
          </p>
          <h2
            className="mt-3 text-3xl font-medium md:text-4xl"
            style={{ color: 'var(--text-primary)' }}
          >
            One platform. Zero chaos.
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-sm" style={{ color: 'var(--text-muted)' }}>
            Every tool your agency needs to deliver great work and get paid for it.
          </p>
        </motion.div>
        <motion.div
          initial="hidden"
          animate={isInView ? 'visible' : 'hidden'}
          variants={stagger}
          className="grid gap-4 md:grid-cols-2 lg:grid-cols-3"
        >
          {FEATURES.map((f, i) => (
            <FeatureCard key={f.title} feature={f} />
          ))}
        </motion.div>
      </div>
    </section>
  );
};

const AI_FEATURES = [
  { icon: Sparkles, title: 'AI Pitch Writer', desc: 'Describe the project, get a full professional pitch in 30 seconds' },
  { icon: PenLine, title: 'AI Copy Generator', desc: 'Ad copy, social captions, email campaigns — any format, any tone' },
  { icon: FileText, title: 'Campaign Report', desc: 'AI writes a full performance report when your campaign closes' },
  { icon: AlertTriangle, title: 'Deadline Risk Detector', desc: 'Flags at-risk campaigns before they miss deadlines' },
  { icon: MessageSquare, title: 'Context-aware Assistant', desc: 'Asks about your actual campaigns, clients and invoices' },
];

const TypewriterDemo = ({ active }) => {
  const [typed, setTyped] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!active) return undefined;
    setTyped('');
    let i = 0;
    const id = setInterval(() => {
      i += 1;
      setTyped(PITCH_SAMPLE.slice(0, i));
      if (i >= PITCH_SAMPLE.length) clearInterval(id);
    }, 50);
    return () => clearInterval(id);
  }, [active]);

  const handleCopy = () => {
    navigator.clipboard.writeText(PITCH_SAMPLE);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      className="rounded-2xl border p-6"
      style={{ background: 'var(--bg-surface)', borderColor: 'var(--border)' }}
    >
      <div className="mb-4 flex items-center gap-2">
        <span className="text-xs font-medium" style={{ color: 'var(--primary)' }}>
          AI Pitch Writer
        </span>
        <span className="flex items-center gap-1 text-xs" style={{ color: 'var(--text-label)' }}>
          <span
            className="inline-block h-1.5 w-1.5 animate-pulse rounded-full"
            style={{ background: 'var(--primary)' }}
          />
          Generating...
        </span>
      </div>
      <p className="mb-4 text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
        Client: Acme Corp. Project: Q4 brand refresh campaign across social and email.
      </p>
      <p className="text-sm leading-relaxed" style={{ color: 'var(--text-primary)' }}>
        {typed}
        <span className="ml-0.5 inline-block w-0.5 animate-pulse bg-current" />
      </p>
      <button type="button" onClick={handleCopy} className={`mt-4 ${secondaryBtn}`} style={secondaryStyle}>
        {copied ? 'Copied!' : 'Copy pitch'}
      </button>
    </div>
  );
};

const AISection = () => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, amount: 0.15 });

  return (
    <section
      ref={ref}
      className="border-y px-6 py-20 lg:px-10"
      style={{
        background: 'var(--primary-subtle)',
        borderColor: 'var(--primary-subtle-border)',
      }}
    >
      <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-2 lg:items-center">
        <motion.div
          initial={{ opacity: 0, x: -32 }}
          animate={isInView ? { opacity: 1, x: 0 } : {}}
          transition={{ duration: 0.5 }}
        >
          <span
            className="inline-block rounded-full border px-3 py-1 text-xs font-medium"
            style={{
              borderColor: 'var(--primary-subtle-border)',
              color: 'var(--primary)',
            }}
          >
            Powered by Llama 3.3
          </span>
          <h2 className="mt-4 text-3xl font-medium md:text-4xl" style={{ color: 'var(--text-primary)' }}>
            Your agency&apos;s AI brain.
          </h2>
          <p className="mt-3 text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>
            Five AI tools built directly into your workflow — not bolted on after the fact.
          </p>
          <ul className="mt-8 space-y-4">
            {AI_FEATURES.map(({ icon: Icon, title, desc }) => (
              <li key={title} className="flex gap-3">
                <div
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg"
                  style={{ background: 'var(--primary-subtle)', color: 'var(--primary)' }}
                >
                  <Icon size={16} />
                </div>
                <div>
                  <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                    {title}
                  </p>
                  <p className="text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                    {desc}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, x: 32 }}
          animate={isInView ? { opacity: 1, x: 0 } : {}}
          transition={{ duration: 0.5 }}
        >
          <TypewriterDemo active={isInView} />
        </motion.div>
      </div>
    </section>
  );
};

const STEPS = [
  { icon: UserPlus, title: 'Create your workspace', desc: 'Sign up, name your agency, invite your team.' },
  { icon: Users, title: 'Add clients & campaigns', desc: 'Import clients, create campaigns, assign deliverables.' },
  { icon: CheckSquare, title: 'Clients review & approve', desc: 'Share a portal link — clients review and approve work online.' },
  { icon: CreditCard, title: 'Get paid', desc: 'Send an invoice, client pays via Stripe. Done.' },
];

const HowItWorksSection = () => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, amount: 0.15 });

  return (
    <section id="how-it-works" ref={ref} className="px-6 py-20 lg:px-10">
      <div className="mx-auto max-w-6xl">
        <motion.div
          initial="hidden"
          animate={isInView ? 'visible' : 'hidden'}
          variants={fadeUp}
          className="mb-14 text-center"
        >
          <p className="text-xs uppercase tracking-wide" style={{ color: 'var(--text-label)' }}>
            Simple by design
          </p>
          <h2 className="mt-3 text-3xl font-medium" style={{ color: 'var(--text-primary)' }}>
            From signup to first invoice in minutes.
          </h2>
        </motion.div>
        <motion.div
          initial="hidden"
          animate={isInView ? 'visible' : 'hidden'}
          variants={{ visible: { transition: { staggerChildren: 0.1 } } }}
          className="relative grid gap-8 md:grid-cols-4"
        >
          <div
            className="absolute top-8 right-0 left-0 hidden border-t border-dashed md:block"
            style={{ borderColor: 'var(--border)' }}
          />
          {STEPS.map((step, i) => {
            const Icon = step.icon;
            return (
              <motion.div key={step.title} variants={fadeUp} className="relative text-center">
                <div
                  className="mx-auto mb-4 flex h-10 w-10 items-center justify-center rounded-full border text-sm font-medium"
                  style={{
                    borderColor: 'var(--primary-subtle-border)',
                    color: 'var(--primary)',
                    background: 'var(--bg-base)',
                  }}
                >
                  {i + 1}
                </div>
                <div
                  className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-lg"
                  style={{ background: 'var(--primary-subtle)', color: 'var(--primary)' }}
                >
                  <Icon size={18} />
                </div>
                <h3 className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                  {step.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                  {step.desc}
                </p>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
};

const ROLES = [
  {
    icon: Building2,
    title: 'Agency Owner',
    desc: 'Full control over clients, campaigns, invoices, team and all AI features.',
    features: ['Full dashboard', 'All AI tools', 'Invoice & billing', 'Team management', 'Analytics'],
    accent: true,
  },
  {
    icon: UserCheck,
    title: 'Team Member',
    desc: 'Focused on the work — see assigned campaigns, manage deliverables, use AI copy tools.',
    features: ['Assigned campaigns', 'Deliverable management', 'AI copy generator', 'Task updates'],
    accent: false,
  },
  {
    icon: Briefcase,
    title: 'Your Client',
    desc: 'A clean professional portal — no agency clutter, just their projects and invoices.',
    features: ['Campaign progress', 'Deliverable review', 'Online payments', 'Approval flow'],
    accent: false,
  },
];

const RolesSection = () => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, amount: 0.15 });

  return (
    <section id="for-clients" ref={ref} className="px-6 py-20 lg:px-10" style={{ background: 'var(--bg-surface)' }}>
      <div className="mx-auto max-w-6xl">
        <motion.div
          initial="hidden"
          animate={isInView ? 'visible' : 'hidden'}
          variants={fadeUp}
          className="mb-12 text-center"
        >
          <h2 className="text-3xl font-medium" style={{ color: 'var(--text-primary)' }}>
            Built for everyone in your agency.
          </h2>
          <p className="mt-3 text-sm" style={{ color: 'var(--text-muted)' }}>
            Three distinct experiences. One platform.
          </p>
        </motion.div>
        <motion.div
          initial="hidden"
          animate={isInView ? 'visible' : 'hidden'}
          variants={stagger}
          className="grid gap-4 md:grid-cols-3"
        >
          {ROLES.map((role) => {
            const Icon = role.icon;
            return (
              <motion.div
                key={role.title}
                variants={fadeUp}
                className="rounded-2xl border p-6"
                style={{
                  background: role.accent ? 'var(--primary-subtle)' : 'var(--bg-subtle)',
                  borderColor: role.accent ? 'var(--primary-subtle-border)' : 'var(--border)',
                }}
              >
                <div
                  className="mb-4 inline-flex rounded-lg p-2"
                  style={{ background: 'var(--primary-subtle)', color: 'var(--primary)' }}
                >
                  <Icon size={20} />
                </div>
                <h3 className="font-medium" style={{ color: 'var(--text-primary)' }}>
                  {role.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                  {role.desc}
                </p>
                <ul className="mt-4 space-y-2">
                  {role.features.map((f) => (
                    <li key={f} className="flex items-center gap-2 text-xs" style={{ color: 'var(--text-primary)' }}>
                      <Check size={14} style={{ color: 'var(--primary)' }} />
                      {f}
                    </li>
                  ))}
                </ul>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
};

const CTASection = () => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, amount: 0.3 });

  return (
    <motion.section
      ref={ref}
      initial={{ opacity: 0, scale: 0.97 }}
      animate={isInView ? { opacity: 1, scale: 1 } : {}}
      transition={{ duration: 0.5 }}
      className="border-y px-6 py-20 text-center lg:px-10"
      style={{
        background: 'linear-gradient(135deg, var(--primary-subtle), transparent)',
        borderColor: 'var(--primary-subtle-border)',
      }}
    >
      <div className="mx-auto max-w-2xl">
        <h2 className="text-3xl font-medium md:text-4xl" style={{ color: 'var(--text-primary)' }}>
          Your agency deserves better tools.
        </h2>
        <p className="mt-3 text-sm" style={{ color: 'var(--text-muted)' }}>
          Start for free. No credit card required.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <motion.div
            animate={isInView ? { scale: [1, 1.03, 1] } : {}}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          >
            <Link to="/register" className={primaryBtn} style={primaryStyle}>
              Get started free →
            </Link>
          </motion.div>
          <Link to="/login" className={secondaryBtn} style={secondaryStyle}>
            Sign in
          </Link>
        </div>
        <p className="mt-6 text-sm" style={{ color: 'var(--text-label)' }}>
          Demo account available — owner@pitchly.dev / Demo@1234
        </p>
      </div>
    </motion.section>
  );
};

const LandingFooter = () => (
  <footer
    className="border-t px-6 py-7 lg:px-10"
    style={{ borderColor: 'var(--border)', borderWidth: '0.5px' }}
  >
    <div className="mx-auto grid max-w-6xl gap-8 md:grid-cols-3">
      <div>
        <div className="flex items-center gap-2">
          <span
            className="h-2 w-2 rounded-full"
            style={{ background: 'var(--primary)', boxShadow: '0 0 6px var(--primary)' }}
          />
          <span className="font-medium" style={{ color: 'var(--text-primary)' }}>
            Pitchly
          </span>
        </div>
        <p className="mt-2 text-sm" style={{ color: 'var(--text-label)' }}>
          Agency management, reimagined.
        </p>
      </div>
      <nav className="flex flex-wrap gap-6 text-sm md:justify-center">
        {[
          { label: 'Features', href: '#features' },
          { label: 'How it works', href: '#how-it-works' },
          { label: 'For clients', href: '#for-clients' },
          { label: 'Sign in', href: '/login', route: true },
        ].map((item) =>
          item.route ? (
            <Link key={item.label} to={item.href} style={{ color: 'var(--text-label)' }}>
              {item.label}
            </Link>
          ) : (
            <a key={item.label} href={item.href} style={{ color: 'var(--text-label)' }}>
              {item.label}
            </a>
          )
        )}
      </nav>
      <div className="text-sm md:text-right" style={{ color: 'var(--text-label)' }}>
        <p>Built with React, Node.js & Groq AI</p>
        <p className="mt-1">© 2025 Pitchly</p>
      </div>
    </div>
  </footer>
);

const LandingPage = () => (
  <div data-theme="dark" className="min-h-screen" style={{ background: 'var(--bg-base)' }}>
    <LandingNavbar />
    <main>
      <HeroSection />
      <ProblemSolutionSection />
      <FeaturesSection />
      <AISection />
      <HowItWorksSection />
      <RolesSection />
      <CTASection />
    </main>
    <LandingFooter />
  </div>
);

export default LandingPage;
