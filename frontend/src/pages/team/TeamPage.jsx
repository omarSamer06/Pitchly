import { useCallback, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, UserCircle } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/context/AuthContext';
import TeamMemberCard from '@/components/team/TeamMemberCard';
import InviteMemberModal from '@/components/team/InviteMemberModal';
import { getTeamMembers, removeTeamMember } from '@/services/teamService';

const cardStyle = {
  background: 'var(--bg-surface)',
  border: '0.5px solid var(--border)',
  boxShadow: 'var(--card-shadow)',
};

const TeamPage = () => {
  const { user } = useAuth();
  const isOwner = user?.role === 'owner';
  const [members, setMembers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);

  const fetchMembers = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await getTeamMembers();
      setMembers(res.data.members || []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load team');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMembers();
  }, [fetchMembers]);

  const handleRemove = async (userId) => {
    if (!window.confirm('Remove this team member? They will lose access.')) return;
    try {
      const res = await removeTeamMember(userId);
      toast.success(res.message || 'Member removed');
      setMembers((prev) => prev.filter((m) => m.user._id !== userId));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to remove member');
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
    >
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-semibold" style={{ color: 'var(--text-primary)' }}>
          Team
        </h1>
        {isOwner && (
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium text-white"
            style={{
              background: 'linear-gradient(135deg, var(--primary), var(--primary-hover))',
            }}
          >
            <Plus size={16} />
            Invite Member
          </button>
        )}
      </div>

      {isLoading ? (
        <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
          Loading team...
        </p>
      ) : members.length === 0 ? (
        <div
          className="flex flex-col items-center justify-center rounded-2xl py-16 text-center"
          style={cardStyle}
        >
          <UserCircle size={40} style={{ color: 'var(--text-label)' }} />
          <p className="mt-4 font-medium" style={{ color: 'var(--text-primary)' }}>
            No team members
          </p>
          <p className="mt-1 text-sm" style={{ color: 'var(--text-muted)' }}>
            Invite colleagues to collaborate on your agency
          </p>
          {isOwner && (
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="mt-6 inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium text-white"
              style={{
                background: 'linear-gradient(135deg, var(--primary), var(--primary-hover))',
              }}
            >
              <Plus size={16} />
              Invite Member
            </button>
          )}
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {members.map((member, index) => (
            <motion.div
              key={member.user._id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05, duration: 0.3 }}
            >
              <TeamMemberCard
                member={member}
                currentUserId={user?._id}
                onRemove={handleRemove}
              />
            </motion.div>
          ))}
        </div>
      )}

      <InviteMemberModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        onSuccess={fetchMembers}
      />
    </motion.div>
  );
};

export default TeamPage;
