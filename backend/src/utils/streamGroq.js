import groq, { GROQ_MODEL } from '../config/groq.js';

// Shared SSE pipe — Groq streams tokens; we forward them without buffering the full reply
export const streamGroqToResponse = async (res, messages) => {
  if (!groq) {
    return res.status(503).json({
      success: false,
      message: 'AI service is not configured',
      data: null,
    });
  }

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders?.();

  try {
    const stream = await groq.chat.completions.create({
      model: GROQ_MODEL,
      messages,
      stream: true,
      temperature: 0.7,
    });

    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content;
      if (content) {
        res.write(content);
      }
    }

    res.end();
  } catch (error) {
    if (!res.headersSent) {
      return res.status(500).json({
        success: false,
        message: error.message || 'AI generation failed',
        data: null,
      });
    }

    res.write(`\n\n[Error: ${error.message || 'AI generation failed'}]`);
    res.end();
  }
};
