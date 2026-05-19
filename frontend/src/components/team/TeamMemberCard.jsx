import { Mail } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { getInitials } from '@/utils/getInitials';

const roleStyles = {
  owner: {
    borderColor: 'var(--role-owner-border)',
    color: 'var(--role-owner-color)',
    background: 'var(--role-owner-bg)',
  },
  member: {
    borderColor: 'var(--role-member-border)',
    color: 'var(--role-member-color)',
    background: 'var(--role-member-bg)',
  },
};

const TeamMemberCard = ({ member, currentUserId, onRemove }) => {
  const user = member.user;
  const isSelf = String(user._id) === String(currentUserId);

  return (
    <div
      className="flex items-center justify-between gap-4 rounded-2xl border p-5 transition-all duration-200"
      style={{ background: 'var(--bg-surface)', borderColor: 'var(--border)' }}
    >
      <div className="flex min-w-0 items-center gap-3">
        <div
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-semibold"
          style={{ background: 'var(--primary-subtle)', color: 'var(--primary)' }}
        >
          {getInitials(user.name)}
        </div>
        <div className="min-w-0">
          <p className="truncate font-medium" style={{ color: 'var(--text-primary)' }}>
            {user.name}
          </p>
          <p className="mt-0.5 flex items-center gap-1 truncate text-sm" style={{ color: 'var(--text-muted)' }}>
            <Mail size={14} className="shrink-0" />
            {user.email}
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-3">
        <Badge variant="outline" className="text-[10px] capitalize" style={roleStyles[member.role] || roleStyles.member}>
          {member.role}
        </Badge>
        {!isSelf && member.role !== 'owner' && (
          <button
            type="button"
            onClick={() => onRemove(user._id)}
            className="rounded-lg px-3 py-1.5 text-sm transition-colors hover:opacity-80"
            style={{ color: 'var(--danger)' }}
          >
            Remove
          </button>
        )}
      </div>
    </div>
  );
};

export default TeamMemberCard;
