import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { toast } from 'sonner';

const baseUrl = import.meta.env.VITE_API_URL;

const QUICK_PROMPTS = [
  'What campaigns are at risk?',
  "Summarize this week's activity",
  'Draft an invoice reminder',
  'Which client owes the most?',
];

const AIChat = () => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const listRef = useRef(null);

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages, isStreaming]);

  const streamChat = async (userText, historyBeforeSend) => {
    setIsStreaming(true);
    setMessages((prev) => [...prev, { role: 'assistant', content: '' }]);

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${baseUrl}/ai/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          message: userText,
          conversationHistory: historyBeforeSend,
        }),
      });

      if (!response.ok) {
        let message = 'Chat request failed';
        try {
          const data = await response.json();
          message = data.message || message;
        } catch {
          message = await response.text();
        }
        throw new Error(message);
      }

      const reader = response.body?.getReader();
      if (!reader) throw new Error('Streaming not supported');

      const decoder = new TextDecoder();
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        if (!chunk) continue;
        setMessages((prev) => {
          const next = [...prev];
          const last = next[next.length - 1];
          if (last?.role === 'assistant') {
            next[next.length - 1] = { ...last, content: last.content + chunk };
          }
          return next;
        });
      }
    } catch (err) {
      toast.error(err.message || 'Failed to get response');
      setMessages((prev) => prev.slice(0, -1));
    } finally {
      setIsStreaming(false);
    }
  };

  const sendMessage = async (text) => {
    const trimmed = text.trim();
    if (!trimmed || isStreaming) return;

    const historyBeforeSend = messages.map((m) => ({ role: m.role, content: m.content }));
    setMessages((prev) => [...prev, { role: 'user', content: trimmed }]);
    setInput('');
    await streamChat(trimmed, historyBeforeSend);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage(input);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  return (
    <div
      className="flex h-full min-h-[560px] flex-col rounded-2xl border"
      style={{ background: 'var(--bg-surface)', borderColor: 'var(--border)' }}
    >
      <div
        className="flex items-center gap-2 border-b px-4 py-3"
        style={{ borderColor: 'var(--border)' }}
      >
        <Sparkles size={18} style={{ color: 'var(--primary)' }} />
        <span className="font-medium" style={{ color: 'var(--text-primary)' }}>
          Pitchly Assistant
        </span>
        <span
          className="rounded-full px-2 py-0.5 text-[10px]"
          style={{
            background: 'var(--bg-subtle)',
            color: 'var(--text-muted)',
            border: '0.5px solid var(--border)',
          }}
        >
          Powered by Llama 3.3
        </span>
      </div>

      <div className="flex flex-wrap gap-2 border-b p-3" style={{ borderColor: 'var(--border)' }}>
        {QUICK_PROMPTS.map((prompt) => (
          <button
            key={prompt}
            type="button"
            disabled={isStreaming}
            onClick={() => sendMessage(prompt)}
            className="rounded-full border px-3 py-1 text-xs transition-opacity disabled:opacity-60"
            style={{
              borderColor: 'var(--border)',
              color: 'var(--text-muted)',
              background: 'var(--bg-subtle)',
            }}
          >
            {prompt}
          </button>
        ))}
      </div>

      <div ref={listRef} className="flex flex-1 flex-col gap-3 overflow-y-auto p-4">
        {messages.length === 0 && (
          <p className="text-center text-sm" style={{ color: 'var(--text-label)' }}>
            Ask about campaigns, clients, invoices, or deadlines.
          </p>
        )}
        {messages.map((msg, index) => (
          <motion.div
            key={`${index}-${msg.role}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className={`max-w-[80%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm ${
              msg.role === 'user' ? 'self-end' : 'self-start'
            }`}
            style={
              msg.role === 'user'
                ? {
                    background: 'var(--primary-subtle)',
                    border: '0.5px solid var(--primary-subtle-border)',
                    color: 'var(--text-primary)',
                  }
                : {
                    background: 'var(--bg-surface)',
                    border: '0.5px solid var(--border)',
                    color: 'var(--text-primary)',
                  }
            }
          >
            {msg.content}
            {msg.role === 'assistant' && isStreaming && index === messages.length - 1 && (
              <span className="ml-0.5 inline-block animate-pulse">|</span>
            )}
          </motion.div>
        ))}
      </div>

      <form
        onSubmit={handleSubmit}
        className="flex gap-2 border-t p-3"
        style={{ borderColor: 'var(--border)' }}
      >
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          rows={1}
          placeholder="Ask anything about your agency..."
          disabled={isStreaming}
          className="max-h-24 min-h-[40px] flex-1 resize-none rounded-lg border px-3 py-2 text-sm outline-none"
          style={{
            background: 'var(--bg-subtle)',
            borderColor: 'var(--border)',
            color: 'var(--text-primary)',
          }}
        />
        <button
          type="submit"
          disabled={isStreaming || !input.trim()}
          className="self-end rounded-lg px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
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

export default AIChat;
