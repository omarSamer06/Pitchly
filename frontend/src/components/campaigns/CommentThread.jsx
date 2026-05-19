import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { getInitials } from '@/utils/getInitials';

const formatTime = (date) =>
  new Date(date).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

const CommentThread = ({ comments = [], onAddComment, isSubmitting }) => {
  const [text, setText] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    await onAddComment(text.trim());
    setText('');
  };

  return (
    <div className="space-y-4">
      <div className="space-y-3">
        <AnimatePresence initial={false}>
          {comments.map((comment) => (
            <motion.div
              key={comment._id || `${comment.createdAt}-${comment.text}`}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="flex gap-3"
            >
              <div
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold"
                style={
                  comment.fromClient
                    ? { background: 'var(--primary-subtle)', color: 'var(--primary)' }
                    : { background: 'var(--bg-subtle)', color: 'var(--text-muted)' }
                }
              >
                {getInitials(comment.user?.name || 'U')}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline gap-2">
                  <span className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                    {comment.user?.name || 'User'}
                  </span>
                  <span className="text-[10px]" style={{ color: 'var(--text-label)' }}>
                    {formatTime(comment.createdAt)}
                  </span>
                </div>
                <p className="mt-1 text-sm" style={{ color: 'var(--text-primary)' }}>
                  {comment.text}
                </p>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        {comments.length === 0 && (
          <p className="text-sm" style={{ color: 'var(--text-label)' }}>
            No comments yet
          </p>
        )}
      </div>

      <form onSubmit={handleSubmit} className="flex gap-2">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={2}
          placeholder="Add a comment..."
          className="flex-1 resize-none rounded-lg border px-3 py-2 text-sm outline-none"
          style={{
            background: 'var(--bg-subtle)',
            borderColor: 'var(--border)',
            color: 'var(--text-primary)',
          }}
        />
        <button
          type="submit"
          disabled={isSubmitting || !text.trim()}
          className="self-end rounded-lg px-4 py-2 text-sm font-medium text-white disabled:opacity-70"
          style={{
            background: 'linear-gradient(135deg, var(--primary), var(--primary-hover))',
          }}
        >
          Send
        </button>
      </form>
    </div>
  );
};

export default CommentThread;
