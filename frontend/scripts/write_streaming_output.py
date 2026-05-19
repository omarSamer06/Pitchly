from pathlib import Path

content = r"""import { Copy } from 'lucide-react';
import { toast } from 'sonner';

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
      </__D__>
      {output && !isStreaming && (
        <button
          type="button"
          onClick={handleCopy}
          className="mt-2 inline-flex items-center gap-1 text-xs"
          style={{ color: 'var(--primary)' }}
        >
          <Copy size={14} /> Copy
        </button>
      )}
    </__D__>
  );
};

export default StreamingOutput;
""".replace("</__D__>", "</div>")

Path(__file__).resolve().parent.parent.joinpath(
    "src/components/ai/StreamingOutput.jsx"
).write_text(content, encoding="utf-8")
print("ok")
