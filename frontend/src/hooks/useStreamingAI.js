import { useCallback, useState } from 'react';

const baseUrl = import.meta.env.VITE_API_URL;

// fetch + ReadableStream — axios cannot stream token-by-token responses
export const useStreamingAI = () => {
  const [output, setOutput] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState(null);

  const reset = useCallback(() => {
    setOutput('');
    setError(null);
  }, []);

  const startStream = useCallback(async (endpoint, body = {}, method = 'POST') => {
    reset();
    setIsStreaming(true);

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${baseUrl}${endpoint}`, {
        method,
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: method === 'GET' ? undefined : JSON.stringify(body),
      });

      if (!response.ok) {
        let message = 'AI request failed';
        try {
          const data = await response.json();
          message = data.message || message;
        } catch {
          message = await response.text();
        }
        throw new Error(message);
      }

      const reader = response.body?.getReader();
      if (!reader) {
        throw new Error('Streaming is not supported in this browser');
      }

      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        if (chunk) {
          setOutput((prev) => prev + chunk);
        }
      }
    } catch (err) {
      setError(err.message || 'Something went wrong');
    } finally {
      setIsStreaming(false);
    }
  }, [reset]);

  return { output, isStreaming, error, startStream, reset, setOutput };
};

export default useStreamingAI;
