import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;

const SAMPLE_PORTRAIT_URL =
  'https://lh3.googleusercontent.com/aida/ALJJyrDUM8uUTJUsk-zOB0w_U5COtdIJj3rNW2JXTkytvxmEY4Qms4N7Dz_y04VEH2Ac7tCuCQoVbmFcdaRniGHL6L1vf2BTzcxo2x_Ey0C8_c0cfPvsfcB5XRyKbOKztAH9cM-Ycy3lTaxCt1fZqBQrZzON1adc68TVLr6w8En6wUnmbC8h6iG1x2wtu_KZBHP1F9h4I1YJiuK-HMiMUoxz85e9xD0bskKrk7Nz4Pnzq5_urPR2u1XJt-TB74hoeA';

const readingSchema = {
  type: Type.OBJECT,
  properties: {
    faceDetected: {
      type: Type.BOOLEAN,
      description: 'Whether a clear human face is visible in the portrait.',
    },
    auraSignature: {
      type: Type.STRING,
      description:
        'A poetic two-word aura signature label such as "Solar Clarity", "Lunar Poise", "Amber Resolve", or "Velvet Horizon".',
    },
    headline: {
      type: Type.STRING,
      description:
        'A calm, evocative 4 to 6 word headline summarizing the reading (e.g., "Quiet Clarity & Rising Momentum").',
    },
    summary: {
      type: Type.STRING,
      description:
        'Two warm, insightful sentences describing the aura and what the next six weeks favor.',
    },
    careerScore: {
      type: Type.INTEGER,
      description: 'Alignment score between 74 and 97 for Career & Wealth.',
    },
    careerPrediction: {
      type: Type.STRING,
      description: 'Two concise sentences of career and wealth outlook.',
    },
    loveScore: {
      type: Type.INTEGER,
      description: 'Alignment score between 74 and 97 for Love & Relationships.',
    },
    lovePrediction: {
      type: Type.STRING,
      description: 'Two concise sentences of love and relationships outlook.',
    },
    healthScore: {
      type: Type.INTEGER,
      description: 'Alignment score between 74 and 97 for Health & Energy.',
    },
    healthPrediction: {
      type: Type.STRING,
      description: 'Two concise sentences of health and energy outlook.',
    },
    eyesTrait: {
      type: Type.STRING,
      description:
        'Specific observation of the eyes and gaze in this portrait, linked to a personal trait (2 sentences max).',
    },
    browTrait: {
      type: Type.STRING,
      description:
        'Specific observation of the brow line and arch in this portrait, linked to adaptability or focus (2 sentences max).',
    },
    jawlineTrait: {
      type: Type.STRING,
      description:
        'Specific observation of the jawline and lower face composure in this portrait, linked to follow-through (2 sentences max).',
    },
  },
  required: [
    'faceDetected',
    'auraSignature',
    'headline',
    'summary',
    'careerScore',
    'careerPrediction',
    'loveScore',
    'lovePrediction',
    'healthScore',
    'healthPrediction',
    'eyesTrait',
    'browTrait',
    'jawlineTrait',
  ],
};

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured on the server.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '12mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.post('/api/analyze-face', async (req, res) => {
    try {
      const { imageBase64, mimeType, useSamplePortrait } = req.body as {
        imageBase64?: string;
        mimeType?: string;
        useSamplePortrait?: boolean;
      };

      let base64Data = '';
      let resolvedMimeType = mimeType || 'image/jpeg';

      if (useSamplePortrait) {
        const imgResp = await fetch(SAMPLE_PORTRAIT_URL);
        if (!imgResp.ok) {
          return res.status(502).json({
            error: 'Could not load the preview portrait for analysis. Try uploading a photo or using your camera.',
          });
        }
        const arrayBuf = await imgResp.arrayBuffer();
        base64Data = Buffer.from(arrayBuf).toString('base64');
        resolvedMimeType = imgResp.headers.get('content-type') || 'image/jpeg';
      } else if (imageBase64) {
        base64Data = imageBase64.replace(/^data:[^;]+;base64,/, '');
      } else {
        return res.status(400).json({ error: 'No portrait image was provided.' });
      }

      const ai = getGeminiClient();

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: {
          parts: [
            {
              inlineData: {
                mimeType: resolvedMimeType,
                data: base64Data,
              },
            },
            {
              text:
                'Perform a calm, refined physiognomy and aura reading of this portrait for the Vesper app. ' +
                'Observe the actual lighting, gaze, brow shape, and jawline composure visible in the image. ' +
                'If no human face is clearly visible, set faceDetected to false while still returning placeholder strings. ' +
                'Keep the tone poetic, grounded, serene, and encouraging—never clinical or alarmist. ' +
                'Match the concise editorial length: headlines 4-6 words, summaries 2 sentences, outlook predictions 1-2 sentences, trait notes 1-2 sentences.',
            },
          ],
        },
        config: {
          systemInstruction:
            'You are Vesper, an editorial physiognomy and aura guide. You read facial harmony—eyes, brow, and jawline—with quiet sophistication and warmth.',
          responseMimeType: 'application/json',
          responseSchema: readingSchema,
        },
      });

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        return res.status(502).json({ error: 'The reading engine returned an empty response.' });
      }

      const parsed = JSON.parse(rawText) as {
        faceDetected: boolean;
        auraSignature: string;
        headline: string;
        summary: string;
        careerScore: number;
        careerPrediction: string;
        loveScore: number;
        lovePrediction: string;
        healthScore: number;
        healthPrediction: string;
        eyesTrait: string;
        browTrait: string;
        jawlineTrait: string;
      };

      if (!parsed.faceDetected) {
        return res.status(422).json({
          error: 'No clear face was detected. Please center your face in steady lighting and try again.',
        });
      }

      const now = new Date();
      const shortDate = now.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

      return res.json({
        reading: {
          id: `reading-${Date.now()}`,
          title: parsed.headline,
          dateLabel: shortDate,
          auraSignature: parsed.auraSignature,
          headline: parsed.headline,
          summary: parsed.summary,
          outlook: {
            career: {
              score: Math.min(99, Math.max(70, Math.round(parsed.careerScore))),
              prediction: parsed.careerPrediction,
            },
            love: {
              score: Math.min(99, Math.max(70, Math.round(parsed.loveScore))),
              prediction: parsed.lovePrediction,
            },
            health: {
              score: Math.min(99, Math.max(70, Math.round(parsed.healthScore))),
              prediction: parsed.healthPrediction,
            },
          },
          traits: {
            eyes: parsed.eyesTrait,
            brow: parsed.browTrait,
            jawline: parsed.jawlineTrait,
          },
        },
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to complete reading.';
      console.error('Face analysis error:', err);
      return res.status(500).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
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
    console.log(`Vesper server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
