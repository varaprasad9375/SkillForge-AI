import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function extractGeminiError(err: unknown): { status: number; message: string } {
  const msg = err instanceof Error ? err.message : String(err);
  if (msg.includes('API_KEY_INVALID') || msg.includes('PERMISSION_DENIED') || msg.includes('403')) {
    return {
      status: 403,
      message: 'Your Gemini API key appears invalid or lacks permission. Please verify it in Settings > Secrets.',
    };
  }
  if (msg.includes('RESOURCE_EXHAUSTED') || msg.includes('429')) {
    return {
      status: 429,
      message: 'Rate limit or quota reached for the Gemini API key. Please retry shortly or check Settings > Secrets.',
    };
  }
  return {
    status: 500,
    message: msg || 'An unexpected error occurred while contacting the AI service.',
  };
}

const MODE_INSTRUCTIONS: Record<string, string> = {
  beginner:
    'Explain concepts as if teaching a complete beginner. Use plain analogies, clear step-by-step bullets, and one tiny concrete example.',
  detailed:
    'Provide a thorough technical explanation covering core mechanics, edge cases, complexity/trade-offs, and best practices.',
  interview:
    'Structure the answer as a crisp, high-scoring technical interview response: 1) concise definition, 2) how it works / approach, 3) trade-offs or complexity, 4) brief real-world example.',
  example:
    'Teach primarily through a clean, realistic, runnable code or workflow example with brief line-by-line annotations.',
  debug:
    'Act as a senior engineer debugging code: identify the exact root cause, explain why it happens, provide the corrected snippet, and suggest one preventive test.',
  quiz:
    'Generate 3 focused multiple-choice practice questions (Beginner, Intermediate, Advanced) with options A–D and reveal the answer key + concise rationale at the bottom.',
};

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      aiConfigured: Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY'),
      timestamp: new Date().toISOString(),
    });
  });

  app.post('/api/tutor', async (req, res) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'GEMINI_API_KEY is not configured on the server. Add your Gemini API key in Settings > Secrets to enable the AI Tutor.',
      });
      return;
    }

    const { messages, mode = 'beginner', language = 'en', context = {}, documentText = '' } = req.body ?? {};
    if (!Array.isArray(messages) || messages.length === 0) {
      res.status(400).json({ error: 'Please enter a question before sending.' });
      return;
    }

    const modeGuide = MODE_INSTRUCTIONS[mode] ?? MODE_INSTRUCTIONS.beginner;
    const langGuide =
      language === 'te'
        ? 'Respond primarily in natural, clear Telugu (using Telugu script) while keeping standard programming keywords, function names, and technical terms in English for clarity.'
        : 'Respond in clear, concise, encouraging English.';

    const studentContext = `Student progress snapshot: level="${context.level ?? 'Beginner'}", targetCareer="${context.targetCareer ?? 'Software Developer'}", completedLessons=${context.completedLessons ?? 0}, solvedProblems=${context.solvedProblems ?? 0}, streakDays=${context.streakDays ?? 0}. Personalize guidance and next-step recommendations using this context.`;
    const docContext =
      typeof documentText === 'string' && documentText.trim().length > 0
        ? `\n\nReference notes/document excerpt provided by the student:\n${documentText.trim().slice(0, 6000)}`
        : '';

    const systemInstruction = `You are SkillForge AI, a senior software engineer and patient personal learning tutor. ${modeGuide} ${langGuide} ${studentContext}${docContext}`;

    const recentMessages = messages.slice(-10);
    const input = recentMessages.map((m: { role: string; text: string }) =>
      m.role === 'assistant'
        ? { type: 'model_output' as const, content: [{ type: 'text' as const, text: String(m.text || '') }] }
        : { type: 'user_input' as const, content: [{ type: 'text' as const, text: String(m.text || '') }] }
    );

    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input,
        system_instruction: systemInstruction,
        generation_config: { thinking_level: 'low' },
        store: false,
      });

      const reply = interaction.output_text?.trim();
      if (!reply) {
        res.status(502).json({ error: 'The AI tutor returned an empty response. Please try again.' });
        return;
      }

      res.json({ reply });
    } catch (err) {
      const mapped = extractGeminiError(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  app.post('/api/mock-interview', async (req, res) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'GEMINI_API_KEY is not configured on the server. Add your Gemini API key in Settings > Secrets to run AI Mock Interviews.',
      });
      return;
    }

    const { action, domain = 'Software Engineering', difficulty = 'Intermediate', questionNumber = 1, totalQuestions = 4, history = [] } =
      req.body ?? {};

    try {
      if (action === 'question') {
        const transcriptSummary = Array.isArray(history) && history.length > 0
          ? history
              .map((h: { question: string; answer: string }, idx: number) => `Q${idx + 1}: ${h.question}\nA${idx + 1}: ${h.answer}`)
              .join('\n\n')
          : 'No prior questions yet.';

        const prompt =
          questionNumber === 1
            ? `Ask interview question 1 of ${totalQuestions} for a ${difficulty}-level ${domain} mock interview. Output only the concise question itself (1–2 sentences), no preamble.`
            : `Based on the candidate's previous answers below, ask question ${questionNumber} of ${totalQuestions} for a ${difficulty}-level ${domain} mock interview. Make it either a thoughtful follow-up probing reasoning or a complementary concept. Output only the concise question itself (1–2 sentences).\n\n${transcriptSummary}`;

        const interaction = await ai.interactions.create({
          model: 'gemini-helium',
          input: prompt,
          system_instruction: 'You are a calibrated, fair technical interviewer conducting a realistic mock interview.',
          generation_config: { thinking_level: 'low' },
          store: false,
        });

        const question = interaction.output_text?.trim();
        if (!question) {
          res.status(502).json({ error: 'Failed to generate interview question. Please try again.' });
          return;
        }
        res.json({ question });
        return;
      }

      if (action === 'evaluate') {
        if (!Array.isArray(history) || history.length === 0) {
          res.status(400).json({ error: 'No interview transcript provided for evaluation.' });
          return;
        }

        const transcript = history
          .map((h: { question: string; answer: string }, idx: number) => `Q${idx + 1}: ${h.question}\nCandidate Answer: ${h.answer}`)
          .join('\n\n');

        const interaction = await ai.interactions.create({
          model: 'gemini-helium',
          input: `Evaluate this ${difficulty}-level ${domain} mock interview transcript rigorously based on technical correctness, reasoning depth, and clarity—not keyword matching.\n\n${transcript}`,
          system_instruction: 'You are a senior hiring panel reviewer returning structured, constructive interview feedback.',
          store: false,
          response_format: {
            type: 'text',
            mime_type: 'application/json',
            schema: {
              type: 'object',
              properties: {
                overallScore: { type: 'integer', description: 'Score from 0 to 100' },
                technicalKnowledge: { type: 'integer', description: 'Score from 0 to 100' },
                communication: { type: 'integer', description: 'Score from 0 to 100' },
                problemSolving: { type: 'integer', description: 'Score from 0 to 100' },
                answerClarity: { type: 'integer', description: 'Score from 0 to 100' },
                summary: { type: 'string' },
                strengths: { type: 'array', items: { type: 'string' } },
                weaknesses: { type: 'array', items: { type: 'string' } },
                improvements: { type: 'array', items: { type: 'string' } },
              },
              required: [
                'overallScore',
                'technicalKnowledge',
                'communication',
                'problemSolving',
                'answerClarity',
                'summary',
                'strengths',
                'weaknesses',
                'improvements',
              ],
            },
          },
        });

        const raw = interaction.output_text?.trim() || '{}';
        const report = JSON.parse(raw);
        res.json({ report });
        return;
      }

      res.status(400).json({ error: 'Invalid mock interview action.' });
    } catch (err) {
      const mapped = extractGeminiError(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  app.post('/api/resume/suggest', async (req, res) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'GEMINI_API_KEY is not configured on the server. Add your Gemini API key in Settings > Secrets to generate resume suggestions.',
      });
      return;
    }

    const { role = 'Software Developer', projectTitle = '', draft = '' } = req.body ?? {};
    if (!projectTitle && !draft) {
      res.status(400).json({ error: 'Provide a project title or draft bullet to polish.' });
      return;
    }

    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: `Rewrite or suggest 3 concise, ATS-friendly resume bullet points for a ${role} candidate.\nProject/Role: ${projectTitle}\nDraft notes: ${draft}`,
        system_instruction: 'Return 3 crisp action-verb-led bullet points with measurable impact placeholders (e.g., [X%]) instead of inventing fake metrics.',
        generation_config: { thinking_level: 'low' },
        store: false,
      });

      res.json({ suggestions: interaction.output_text?.trim() || '' });
    } catch (err) {
      const mapped = extractGeminiError(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  if (!isProd) {
    // Serve a clean no-WebSocket /@vite/client shim in middleware mode so Vite 8
    // never attempts ws://localhost:24678 connections when HMR is disabled.
    app.get('/@vite/client', (_req, res) => {
      res.type('application/javascript').send(`
const sheetsMap = new Map();
export function updateStyle(id, content) {
  let style = sheetsMap.get(id);
  if (!style) {
    style = document.createElement('style');
    style.setAttribute('type', 'text/css');
    style.setAttribute('data-vite-dev-id', id);
    style.textContent = content;
    document.head.appendChild(style);
    sheetsMap.set(id, style);
  } else {
    style.textContent = content;
  }
}
export function removeStyle(id) {
  const style = sheetsMap.get(id);
  if (style) {
    document.head.removeChild(style);
    sheetsMap.delete(id);
  }
}
export function createHotContext() {
  return {
    data: {},
    accept() {},
    acceptExports() {},
    dispose() {},
    prune() {},
    decline() {},
    invalidate() {},
    on() {},
    off() {},
    send() {},
  };
}
export function injectQuery(url, query) {
  if (!query) return url;
  return url + (url.includes('?') ? '&' : '?') + query;
}
export class ErrorOverlay extends HTMLElement {}
`);
    });

    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        ws: false,
        watch: null,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SkillForge AI server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
