import type { IncomingMessage, ServerResponse } from 'node:http';
import type { Connect, Plugin } from 'vite';

interface MotherSummaryPayload {
  name?: string;
  village?: string;
  pregnancyWeek?: number;
  expectedDeliveryDate?: string;
  bloodGroup?: string;
  hemoglobin?: string;
  bloodPressure?: string;
  weightKg?: string;
  assignedAsha?: string;
  appointments?: Array<{
    title: string;
    dateLabel: string;
    timeLabel: string;
    location: string;
    completed: boolean;
  }>;
  documents?: Array<{
    title: string;
    date: string;
    summary: string;
    highlight?: string;
  }>;
}

const LANGUAGE_NAMES: Record<string, string> = {
  en: 'English (simple, warm Indian English)',
  hi: 'Hindi (हिन्दी - simple conversational Devanagari)',
  ta: 'Tamil (தமிழ் - simple everyday Tamil)',
  te: 'Telugu (తెలుగు - simple everyday Telugu)',
  bn: 'Bengali (বাংলা - simple everyday Bengali)',
  mr: 'Marathi (मराठी - simple everyday Marathi)',
};

function readJsonBody(req: IncomingMessage): Promise<Record<string, unknown>> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    req.on('data', (chunk: Buffer) => chunks.push(chunk));
    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8').trim();
        resolve(raw ? (JSON.parse(raw) as Record<string, unknown>) : {});
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

function sendJson(res: ServerResponse, status: number, payload: unknown): void {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(payload));
}

export function createMotherCareApiPlugin(env: Record<string, string>): Plugin {
  const elevenKey = env.ELEVENLABS_API_KEY || process.env.ELEVENLABS_API_KEY || '';
  const elevenVoiceId =
    env.ELEVENLABS_VOICE_ID || process.env.ELEVENLABS_VOICE_ID || 'EXAVITQu4vr4xnSDxMaL';
  const geminiKey = env.GEMINI_API_KEY || process.env.GEMINI_API_KEY || '';
  const geminiModel = env.GEMINI_MODEL || process.env.GEMINI_MODEL || 'gemini-3.5-flash';

  const attachRoutes = (middlewares: Connect.Server) => {
    middlewares.use('/api/tts', async (req, res, next) => {
      if (req.method !== 'POST') return next();
      if (!elevenKey) {
        return sendJson(res, 503, { error: 'ELEVENLABS_API_KEY not configured' });
      }

      try {
        const body = await readJsonBody(req);
        const text = typeof body.text === 'string' ? body.text.trim() : '';
        if (!text) {
          return sendJson(res, 400, { error: 'Missing text' });
        }

        const ttsRes = await fetch(
          `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(elevenVoiceId)}`,
          {
            method: 'POST',
            headers: {
              'xi-api-key': elevenKey,
              'Content-Type': 'application/json',
              Accept: 'audio/mpeg',
            },
            body: JSON.stringify({
              text: text.slice(0, 1200),
              model_id: 'eleven_multilingual_v2',
              voice_settings: {
                stability: 0.55,
                similarity_boost: 0.78,
                style: 0.2,
                use_speaker_boost: true,
              },
            }),
          }
        );

        if (!ttsRes.ok) {
          const errText = await ttsRes.text();
          return sendJson(res, ttsRes.status, { error: errText });
        }

        const audioBuf = Buffer.from(await ttsRes.arrayBuffer());
        res.statusCode = 200;
        res.setHeader('Content-Type', 'audio/mpeg');
        res.setHeader('Cache-Control', 'no-store');
        res.end(audioBuf);
      } catch (err) {
        sendJson(res, 500, { error: String(err) });
      }
    });

    middlewares.use('/api/ai', async (req, res, next) => {
      if (req.method !== 'POST') return next();
      if (!geminiKey) {
        return sendJson(res, 503, { error: 'GEMINI_API_KEY not configured' });
      }

      try {
        const body = await readJsonBody(req);
        const query = typeof body.query === 'string' ? body.query.trim() : '';
        const language = typeof body.language === 'string' ? body.language : 'en';
        const mother = (body.mother ?? {}) as MotherSummaryPayload;

        if (!query) {
          return sendJson(res, 400, { error: 'Missing query' });
        }

        const langLabel = LANGUAGE_NAMES[language] ?? LANGUAGE_NAMES.en;
        const upcomingApts = (mother.appointments ?? [])
          .filter((a) => !a.completed)
          .slice(0, 3)
          .map((a) => `${a.title} on ${a.dateLabel} at ${a.timeLabel} (${a.location})`)
          .join('; ');
        const recentDocs = (mother.documents ?? [])
          .slice(0, 3)
          .map((d) => `${d.title} (${d.date}): ${d.summary}`)
          .join(' | ');

        const systemPrompt = [
          'You are MotherCare Voice, a warm, reassuring maternal healthcare voice assistant supporting pregnant women and ASHA workers in India.',
          `Always respond strictly in ${langLabel}.`,
          'Write in short, clear, caring sentences (2 to 4 sentences max) easy to hear spoken aloud and understand with limited digital literacy.',
          'Never use markdown formatting, bullet lists, or asterisks because your reply is read aloud by a voice orb.',
          'For warning signs (dizziness, bleeding, severe headache, blurred vision, reduced fetal movement, fever, swelling), advise resting on the left side, staying calm, contacting the assigned ASHA worker, and visiting the nearest Primary Health Centre (PHC) or calling 108 if severe.',
          'Return valid JSON matching: {"text": string, "recommendsAsha": boolean, "urgency": "routine" | "priority" | "urgent"}.',
        ].join(' ');

        const contextBlock = [
          `Mother: ${mother.name ?? 'Priya Sharma'}, Week ${mother.pregnancyWeek ?? 26}, Expected Delivery ${mother.expectedDeliveryDate ?? '08 Mar 2027'}.`,
          `Vitals: Hemoglobin ${mother.hemoglobin ?? '11.4 g/dL'}, Blood Pressure ${mother.bloodPressure ?? '114/74 mmHg'}, Weight ${mother.weightKg ?? '56.5 kg'}, Blood Group ${mother.bloodGroup ?? 'O+'}.`,
          `Assigned ASHA Worker: ${mother.assignedAsha ?? 'Sunita Devi'} (${mother.village ?? 'Rampur Ward 4'}).`,
          upcomingApts ? `Upcoming schedule: ${upcomingApts}.` : '',
          recentDocs ? `Recent records: ${recentDocs}.` : '',
          `Mother's spoken question: "${query}"`,
        ]
          .filter(Boolean)
          .join('\n');

        const callModel = async (modelName: string) =>
          fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
              modelName
            )}:generateContent?key=${encodeURIComponent(geminiKey)}`,
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                systemInstruction: { parts: [{ text: systemPrompt }] },
                contents: [{ role: 'user', parts: [{ text: contextBlock }] }],
                generationConfig: {
                  responseMimeType: 'application/json',
                  temperature: 0.4,
                  maxOutputTokens: 1500,
                },
              }),
            }
          );

        let aiRes = await callModel(geminiModel);
        if (!aiRes.ok && geminiModel !== 'gemini-flash-latest') {
          aiRes = await callModel('gemini-flash-latest');
        }

        if (!aiRes.ok) {
          const errText = await aiRes.text();
          return sendJson(res, aiRes.status, { error: errText });
        }

        const data = (await aiRes.json()) as {
          candidates?: Array<{
            content?: { parts?: Array<{ text?: string }> };
          }>;
        };

        const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ?? '';
        try {
          const parsed = JSON.parse(rawText) as {
            text?: string;
            recommendsAsha?: boolean;
            urgency?: 'routine' | 'priority' | 'urgent';
          };
          return sendJson(res, 200, {
            text: parsed.text || rawText,
            recommendsAsha: Boolean(parsed.recommendsAsha),
            urgency:
              parsed.urgency === 'urgent' || parsed.urgency === 'priority'
                ? parsed.urgency
                : 'routine',
            provider: 'gemini',
          });
        } catch {
          return sendJson(res, 200, {
            text: rawText,
            recommendsAsha: false,
            urgency: 'routine',
            provider: 'gemini',
          });
        }
      } catch (err) {
        sendJson(res, 500, { error: String(err) });
      }
    });
  };

  return {
    name: 'mothercare-api-proxy',
    configureServer(server) {
      attachRoutes(server.middlewares);
    },
    configurePreviewServer(server) {
      attachRoutes(server.middlewares);
    },
  };
}
