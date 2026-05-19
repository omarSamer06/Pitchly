import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import DeliverableCard from '@/components/campaigns/DeliverableCard';
import { updateDeliverable } from '@/services/campaignService';
import { DELIVERABLE_COLUMNS } from '@/utils/campaignStyles';

const DeliverableBoard = ({ campaignId, deliverables, onUpdate, onSelect }) => {
  const [items, setItems] = useState(deliverables);

  useEffect(() => {
    setItems(deliverables);
  }, [deliverables]);

  const grouped = DELIVERABLE_COLUMNS.reduce((acc, col) => {
    acc[col.key] = items.filter((d) => d.status === col.key);
    return acc;
  }, {});

  const handleDrop = async (status, deliverableId) => {
    const item = items.find((d) => d._id === deliverableId);
    if (!item || item.status === status) return;

    const previous = [...items];
    setItems((prev) =>
      prev.map((d) => (d._id === deliverableId ? { ...d, status } : d))
    );

    try {
      const res = await updateDeliverable(campaignId, deliverableId, { status });
      const updated = res.data.deliverable;
      setItems((prev) => prev.map((d) => (d._id === updated._id ? updated : d)));
      onUpdate?.(updated);
    } catch (err) {
      setItems(previous);
      toast.error(err.response?.data?.message || 'Failed to update status');
    }
  };

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
      {DELIVERABLE_COLUMNS.map((col) => (
        <div
          key={col.key}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            const id = e.dataTransfer.getData('deliverableId');
            if (id) handleDrop(col.key, id);
          }}
          className="flex min-h-[200px] flex-col gap-3"
        >
          <div className="flex items-center justify-between">
            <span
              className="text-xs font-medium uppercase tracking-wide"
              style={{ color: 'var(--text-label)' }}
            >
              {col.label}
            </span>
            <span
              className="rounded-full px-2 py-0.5 text-[10px]"
              style={{
                background: 'var(--bg-subtle)',
                color: 'var(--text-muted)',
                border: '0.5px solid var(--border)',
              }}
            >
              {grouped[col.key]?.length || 0}
            </span>
          </div>

          {grouped[col.key]?.length === 0 ? (
            <div
              className="flex flex-1 items-center justify-center rounded-xl border border-dashed p-4 text-center text-sm"
              style={{ borderColor: 'var(--border)', color: 'var(--text-label)' }}
            >
              Drop here
            </div>
          ) : (
            grouped[col.key].map((d) => (
              <DeliverableCard
                key={d._id}
                deliverable={d}
                onClick={() => onSelect?.(d)}
              />
            ))
          )}
        </div>
      ))}
    </div>
  );
};

export default DeliverableBoard;
