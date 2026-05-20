import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  CheckCircle2,
  FileText,
  Megaphone,
  Plus,
  TrendingUp,
  Users,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { toast } from 'sonner';
import { useAuth } from '@/context/AuthContext';
import StatCard from '@/components/dashboard/StatCard';
import CampaignFormModal from '@/components/campaigns/CampaignFormModal';
import { Badge } from '@/components/ui/badge';
import { getCampaigns } from '@/services/campaignService';
import {
  getDashboardStats,
  getRecentActivity,
  getRevenueChart,
  getTeamWorkload,
} from '@/services/dashboardService';
import { getInitials } from '@/utils/getInitials';
import { deadlineRiskLabels, deadlineRiskStyles } from '@/utils/campaignStyles';
import { DashboardPageSkeleton } from '@/components/ui/PageSkeletons';

const PERIODS = [
  { key: 'week', label: 'Week' },
  { key: 'month', label: 'Month' },
  { key: 'year', label: 'Year' },
];

const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
};

const daysUntil = (endDate) => {
  const end = new Date(endDate);
  const now = new Date();
  return Math.ceil((end - now) / (1000 * 60 * 60 * 24));
};

const activityIcon = (type) => {
  if (type === 'approved') return CheckCircle2;
  if (type === 'invoice' || type === 'client' || type === 'campaign') return FileText;
  return AlertTriangle;
};

const activityColor = (type) => {
  if (type === 'approved') return 'var(--success)';
  if (type === 'invoice' || type === 'client' || type === 'campaign') return 'var(--primary)';
  return 'var(--warning)';
};

const formatActivityTime = (date) =>
  new Date(date).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });

const MemberWelcome = ({ user }) => (
  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.35 }}>
    <h2 className="text-2xl font-semibold" style={{ color: 'var(--text-primary)' }}>
      Welcome back, {user?.name}
    </h2>
    <p className="mt-2 text-sm" style={{ color: 'var(--text-muted)' }}>
      Your owner dashboard is available to agency owners. Head to Campaigns to see your assignments.
    </p>
  </motion.div>
);

const DashboardPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const isOwner = user?.role === 'owner';

  const [stats, setStats] = useState(null);
  const [chart, setChart] = useState([]);
  const [period, setPeriod] = useState('month');
  const [activity, setActivity] = useState([]);
  const [workload, setWorkload] = useState([]);
  const [campaigns, setCampaigns] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);

  const agencyName = user?.agency?.name || 'Your agency';
  const today = new Date().toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  const fetchDashboard = useCallback(async () => {
    if (!isOwner) return;
    setIsLoading(true);
    try {
      const [statsRes, chartRes, activityRes, workloadRes, campaignsRes] = await Promise.all([
        getDashboardStats(),
        getRevenueChart(period),
        getRecentActivity(),
        getTeamWorkload(),
        getCampaigns(),
      ]);
      setStats(statsRes.data.stats);
      setChart(chartRes.data.chart || []);
      setActivity(activityRes.data.activity || []);
      setWorkload(workloadRes.data.workload || []);
      setCampaigns(campaignsRes.data.campaigns || []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load dashboard');
    } finally {
      setIsLoading(false);
    }
  }, [isOwner, period]);

  useEffect(() => {
    if (!isOwner) return;
    fetchDashboard();
  }, [fetchDashboard, isOwner]);

  const atRiskCampaigns = useMemo(
    () =>
      campaigns.filter(
        (c) => c.deadlineRisk === 'at_risk' || c.deadlineRisk === 'overdue'
      ),
    [campaigns]
  );

  const maxWorkload = useMemo(
    () => Math.max(1, ...workload.map((w) => w.assignedCount)),
    [workload]
  );

  if (!isOwner) {
    return <MemberWelcome user={user} />;
  }

  if (isLoading && !stats) {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.35 }}>
        <DashboardPageSkeleton />
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.35 }}
      className="flex flex-col gap-8"
    >
      <motion.div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold" style={{ color: 'var(--text-primary)' }}>
            {getGreeting()}, {user?.name?.split(' ')[0]}
          </h1>
          <p className="mt-1 text-sm" style={{ color: 'var(--text-label)' }}>
            {agencyName} · {today}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 self-start rounded-lg px-4 py-2 text-sm font-medium text-white"
          style={{ background: 'linear-gradient(135deg, var(--primary), var(--primary-hover))' }}
        >
          <Plus size={16} />
          New Campaign
        </button>
      </motion.div>

      <motion.div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={Megaphone} label="Active Campaigns" value={stats?.activeCampaigns ?? 0} index={0} />
        <StatCard icon={Users} label="Total Clients" value={stats?.totalClients ?? 0} index={1} />
        <StatCard icon={TrendingUp} label="Total Revenue" value={stats?.totalRevenue ?? 0} format="currency" index={2} />
        <StatCard
          icon={AlertTriangle}
          label="At Risk"
          value={stats?.atRiskCampaigns ?? 0}
          valueColor={stats?.atRiskCampaigns > 0 ? 'var(--danger)' : undefined}
          index={3}
        />
      </motion.div>

      <motion.div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <motion.div
          className="rounded-2xl p-6 lg:col-span-2"
          style={{
            background: 'var(--bg-surface)',
            border: '0.5px solid var(--border)',
            boxShadow: 'var(--card-shadow)',
          }}
        >
          <motion.div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="text-lg font-medium" style={{ color: 'var(--text-primary)' }}>
              Revenue
            </h2>
            <div className="flex gap-1 rounded-lg p-1" style={{ background: 'var(--bg-subtle)' }}>
              {PERIODS.map((p) => (
                <button
                  key={p.key}
                  type="button"
                  onClick={() => setPeriod(p.key)}
                  className="rounded-md px-3 py-1 text-xs font-medium transition-colors"
                  style={{
                    background: period === p.key ? 'var(--bg-surface)' : 'transparent',
                    color: period === p.key ? 'var(--text-primary)' : 'var(--text-label)',
                    boxShadow: period === p.key ? 'var(--card-shadow)' : 'none',
                  }}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </motion.div>
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={chart} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--primary)" stopOpacity={0.15} />
                  <stop offset="100%" stopColor="var(--primary)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="label" tick={{ fill: 'var(--text-label)', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: 'var(--text-label)', fontSize: 11 }} axisLine={false} tickLine={false} width={48} />
              <Tooltip
                contentStyle={{
                  background: 'var(--bg-surface)',
                  border: '0.5px solid var(--border)',
                  borderRadius: 8,
                  color: 'var(--text-primary)',
                }}
                formatter={(v) => [
                  new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD' }).format(v),
                  'Revenue',
                ]}
              />
              <Area type="monotone" dataKey="revenue" stroke="var(--primary)" strokeWidth={2} fill="url(#revenueFill)" />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        <motion.div
          className="rounded-2xl p-5"
          style={{
            background: 'var(--bg-surface)',
            border: '0.5px solid var(--border)',
            boxShadow: 'var(--card-shadow)',
          }}
        >
          <motion.div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-medium" style={{ color: 'var(--text-primary)' }}>
              At Risk
            </h2>
            <span
              className="rounded-full px-2 py-0.5 text-xs font-medium"
              style={{
                background: 'var(--danger-bg)',
                color: 'var(--danger)',
                border: '0.5px solid var(--danger-border)',
              }}
            >
              {atRiskCampaigns.length}
            </span>
          </motion.div>
          {atRiskCampaigns.length === 0 ? (
            <motion.div className="flex flex-col items-center gap-2 py-8 text-center">
              <CheckCircle2 size={28} style={{ color: 'var(--success)' }} />
              <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                All campaigns on track
              </p>
            </motion.div>
          ) : (
            <ul className="space-y-3">
              {atRiskCampaigns.map((campaign) => {
                const days = daysUntil(campaign.endDate);
                return (
                  <li key={campaign._id}>
                    <button
                      type="button"
                      onClick={() => navigate(`/campaigns/${campaign._id}`)}
                      className="w-full rounded-lg p-2 text-left transition-colors"
                      style={{ background: 'transparent' }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = 'var(--bg-subtle)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = 'transparent';
                      }}
                    >
                      <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                        {campaign.title}
                      </p>
                      <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                        {campaign.client?.name}
                      </p>
                      <motion.div className="mt-2 flex items-center justify-between gap-2">
                        <Badge variant="outline" className="text-[10px]" style={deadlineRiskStyles[campaign.deadlineRisk]}>
                          {deadlineRiskLabels[campaign.deadlineRisk]}
                        </Badge>
                        <span className="text-xs" style={{ color: 'var(--danger)' }}>
                          {days < 0 ? `${Math.abs(days)} days overdue` : `${days} days left`}
                        </span>
                      </motion.div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </motion.div>
      </motion.div>

      <motion.div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <motion.div
          className="rounded-2xl p-5"
          style={{
            background: 'var(--bg-surface)',
            border: '0.5px solid var(--border)',
            boxShadow: 'var(--card-shadow)',
          }}
        >
          <h2 className="mb-4 text-lg font-medium" style={{ color: 'var(--text-primary)' }}>
            Recent Activity
          </h2>
          <motion.ul className="space-y-4">
            {activity.slice(0, 10).map((item, i) => {
              const Icon = activityIcon(item.type);
              return (
                <motion.li
                  key={`${item.type}-${item.date}-${i}`}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.04 }}
                  className="flex gap-3"
                >
                  <Icon size={18} style={{ color: activityColor(item.type), flexShrink: 0 }} />
                  <motion.div className="min-w-0 flex-1">
                    <p className="text-sm" style={{ color: 'var(--text-primary)' }}>
                      {item.description}
                    </p>
                    <p className="mt-0.5 text-xs" style={{ color: 'var(--text-label)' }}>
                      {item.actorName} · {formatActivityTime(item.date)}
                    </p>
                  </motion.div>
                </motion.li>
              );
            })}
          </motion.ul>
          {activity.length > 0 && (
            <Link to="/campaigns" className="mt-4 inline-block text-xs font-medium" style={{ color: 'var(--primary)' }}>
              View all
            </Link>
          )}
        </motion.div>

        <motion.div
          className="rounded-2xl p-5"
          style={{
            background: 'var(--bg-surface)',
            border: '0.5px solid var(--border)',
            boxShadow: 'var(--card-shadow)',
          }}
        >
          <h2 className="mb-4 text-lg font-medium" style={{ color: 'var(--text-primary)' }}>
            Team Workload
          </h2>
          {workload.length === 0 ? (
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
              No team members yet
            </p>
          ) : (
            <ul className="space-y-4">
              {workload.map((member, i) => (
                <li key={member.memberId || member.memberName}>
                  <motion.div className="mb-2 flex items-center gap-2">
                    <motion.div
                      className="flex h-8 w-8 items-center justify-center rounded-full text-xs font-semibold"
                      style={{ background: 'var(--primary-subtle)', color: 'var(--primary)' }}
                    >
                      {getInitials(member.memberName)}
                    </motion.div>
                    <span className="flex-1 text-sm" style={{ color: 'var(--text-primary)' }}>
                      {member.memberName}
                    </span>
                    <span className="text-xs" style={{ color: 'var(--text-label)' }}>
                      {member.assignedCount}
                    </span>
                  </motion.div>
                  <motion.div className="h-2 overflow-hidden rounded-full" style={{ background: 'var(--border)' }}>
                    <motion.div
                      className="h-full rounded-full"
                      initial={{ width: 0 }}
                      animate={{ width: `${(member.assignedCount / maxWorkload) * 100}%` }}
                      transition={{ delay: i * 0.05, duration: 0.6, ease: 'easeOut' }}
                      style={{ background: 'var(--primary)' }}
                    />
                  </motion.div>
                </li>
              ))}
            </ul>
          )}
        </motion.div>
      </motion.div>

      <CampaignFormModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        onSuccess={() => {
          setModalOpen(false);
          fetchDashboard();
        }}
      />
    </motion.div>
  );
};

export default DashboardPage;