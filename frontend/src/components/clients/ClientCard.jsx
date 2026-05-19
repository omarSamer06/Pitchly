import { Link } from 'react-router-dom';
import { Building2, Mail, Phone } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { getInitials } from '@/utils/getInitials';

const ClientCard = ({ client }) => (
  <Link
    to={`/clients/${client._id}`}
    className="block rounded-2xl border p-5 transition-all duration-200"
    style={{ background: 'var(--bg-surface)', borderColor: 'var(--border)' }}
    onMouseEnter={(e) => {
      e.currentTarget.style.borderColor = 'var(--primary-subtle-border)';
      e.currentTarget.style.background =
        'color-mix(in srgb, var(--primary-subtle) 30%, var(--bg-surface))';
    }}
    onMouseLeave={(e) => {
      e.currentTarget.style.borderColor = 'var(--border)';
      e.currentTarget.style.background = 'var(--bg-surface)';
    }}
  >
    <div className="flex items-start justify-between gap-3">
      <div className="flex min-w-0 items-center gap-3">
        <div
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-semibold"
          style={{ background: 'var(--primary-subtle)', color: 'var(--primary)' }}
        >
          {getInitials(client.name)}
        </div>
        <div className="min-w-0">
          <p className="truncate font-medium" style={{ color: 'var(--text-primary)' }}>
            {client.name}
          </p>
          {client.company && (
            <p className="mt-0.5 flex items-center gap-1 truncate text-sm" style={{ color: 'var(--text-muted)' }}>
              <Building2 size={14} className="shrink-0" />
              {client.company}
            </p>
          )}
        </div>
      </div>
      <Badge
        variant="outline"
        className="shrink-0 text-[10px]"
        style={
          client.portalAccess
            ? { borderColor: 'var(--success-border)', color: 'var(--success)', background: 'var(--success-bg)' }
            : { borderColor: 'var(--border)', color: 'var(--text-muted)', background: 'var(--bg-subtle)' }
        }
      >
        {client.portalAccess ? 'Portal on' : 'No portal'}
      </Badge>
    </div>
    <div className="mt-4 space-y-1.5">
      <p className="flex items-center gap-2 truncate text-sm" style={{ color: 'var(--text-muted)' }}>
        <Mail size={14} className="shrink-0" />
        {client.email}
      </p>
      {client.phone && (
        <p className="flex items-center gap-2 text-sm" style={{ color: 'var(--text-muted)' }}>
          <Phone size={14} className="shrink-0" />
          {client.phone}
        </p>
      )}
    </div>
  </Link>
);

export default ClientCard;
