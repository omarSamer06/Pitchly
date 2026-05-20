import { Copy } from 'lucide-react';
import { toast } from 'sonner';
import { btnTextLink } from '@/utils/buttonClasses';

const StreamingOutput = ({ output, isStreaming, warningTint = false }) => {
  const handleCopy = async () => {
    if (!output) return;
    try {
      await navigator.clipboard.writeText(output);
      toast.success('Copied to clipboard');
    } catch {
      toast.error('Failed to copy');
    }
  };

  return (
    <div className="mt-4">
      <div
        className="min-h-32 whitespace-pre-wrap rounded-xl border p-4 text-sm"
        style={{
          background: warningTint ? 'var(--warning-bg)' : 'var(--bg-subtle)',
          borderColor: warningTint ? 'var(--warning-border)' : 'var(--border)',
          color: 'var(--text-primary)',
        }}
      >
        {output || (isStreaming ? 'Generating...' : 'Output will appear here')}
        {isStreaming && <span className="ml-0.5 inline-block animate-pulse">|</span>}
      </div>
      {output && !isStreaming && (
        <button type="button" onClick={handleCopy} className={`${btnTextLink} mt-2`}>
          <Copy size={14} /> Copy
        </button>
      )}
    </div>
  );
};

export default StreamingOutput;
