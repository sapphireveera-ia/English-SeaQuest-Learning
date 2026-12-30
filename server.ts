import express, { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI, Type } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Primary model and fallback models for high-demand spikes (503/429)
export const GEMINI_MODEL = 'gemini-3.1-flash-lite';
export const FALLBACK_MODELS = ['gemini-3.1-flash-lite', 'gemini-3.8-flash'];

// Helper to get GoogleGenAI client with User-Agent header
function getGeminiClient(customApiKey?: string): GoogleGenAI {
  const key = customApiKey || process.env.GEMINI_API_KEY;
  if (!key) {
    throw new Error('GEMINI_API_KEY tidak ditemukan. Masukkan API key di menu Pengaturan.');
  }
  return new GoogleGenAI({
    apiKey: key,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// Robust caller with exponential backoff and automatic multi-model failover
async function callGeminiWithRetryAndFallback(
  ai: GoogleGenAI,
  requestParams: { contents: any; config?: any }
): Promise<any> {
  let lastError: any = null;

  for (const model of FALLBACK_MODELS) {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        console.log(`[AI Engine] Calling model ${model} (attempt ${attempt + 1})...`);
        const response = await ai.models.generateContent({
          ...requestParams,
          model,
        });

        if (response && response.text) {
          console.log(`[AI Engine] Successfully generated with model: ${model}`);
          return response;
        }
      } catch (err: any) {
        lastError = err;
        const msg = err?.message || String(err);
        console.warn(`[AI Engine] Model ${model} attempt ${attempt + 1} failed: ${msg}`);

        const isTransient =
          err?.status === 503 ||
          err?.status === 429 ||
          msg.includes('503') ||
          msg.includes('429') ||
          msg.includes('high demand') ||
          msg.includes('UNAVAILABLE') ||
          msg.includes('RESOURCE_EXHAUSTED');

        if (isTransient) {
          await new Promise((res) => setTimeout(res, 800));
        } else {
          break;
        }
      }
    }
  }

  throw lastError;
}

// Format error cleanly for teachers (no raw JSON blobs)
function formatGeminiError(error: any): string {
  if (!error) return 'Terjadi kendala saat menghubungi server AI.';
  let raw = error.message || String(error);

  // If raw contains stringified JSON anywhere, try to extract error message
  try {
    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      if (parsed.error && parsed.error.message) {
        raw = parsed.error.message;
      }
    }
  } catch {
    // ignore parse error
  }

  if (raw.includes('503') || raw.includes('high demand') || raw.includes('UNAVAILABLE')) {
    return 'Server AI sedang sibuk sementara (503). Anda dapat klik "Coba Lagi" atau klik "Lanjut Cepat" untuk menyusun materi langsung.';
  }
  if (raw.includes('429') || raw.includes('RESOURCE_EXHAUSTED') || raw.includes('quota')) {
    return 'Batas kuota gratis AI tercapai. Anda dapat memasukkan API Key Gemini pribadi di menu Pengaturan atau gunakan pembuatan cepat.';
  }

  return raw;
}

// 1. Analyze material and extract Material Bank
app.post('/api/gemini/analyze-material', async (req: Request, res: Response) => {
  try {
    const customKey = req.headers['x-gemini-api-key'] as string | undefined;
    const ai = getGeminiClient(customKey);
    const { text, files, topic, gradeLevel, difficulty, teacherNotes } = req.body;

    const parts: any[] = [];

    // Multimodal attachments (PDF or images)
    if (files && Array.isArray(files)) {
      for (const file of files) {
        if (file.data && file.mimeType) {
          parts.push({
            inlineData: {
              mimeType: file.mimeType,
              data: file.data, // base64
            },
          });
        }
      }
    }

    const systemPrompt = `Kamu adalah guru bahasa Inggris SD berpengalaman di Indonesia. Tugasmu adalah menganalisis materi pembelajaran bahasa Inggris dan mengekstraknya menjadi "Bank Materi" terstruktur untuk murid ${gradeLevel || 'Kelas 3 SD'} (usia 8-9 tahun), tingkat kesulitan: ${difficulty || 'Sedang'}.

ATURAN PENTING:
1. Jika materi berasal dari dokumen/teks/gambar yang diunggah, HANYA ekstrak kosakata, pola kalimat, dan tata bahasa yang BENAR-BENAR ADA di materi. Jangan mengarang kosakata di luar materi.
2. Jika hanya diberikan topik (misal: "${topic || ''}"), buatkan materi dasar yang lengkap, natural, dan sesuai level ${gradeLevel || 'Kelas 3 SD'}.
3. Tuliskan 'pronunciationHintId' yaitu panduan cara baca sederhana bergaya Indonesia (misal: "klaim" untuk climb, "dens" untuk dance, "rid" untuk read, "stadi" untuk study).
4. Berikan satu emoji yang paling tepat dan representatif untuk setiap kosakata.
5. Ekstrak pola kalimat (sentencePatterns) beserta contoh dan artinya dalam bahasa Indonesia.
6. Catat aturan tata bahasa ramah anak (grammarNotes) dalam bahasa Indonesia sederhana.
${teacherNotes ? `7. Catatan khusus dari guru: "${teacherNotes}"` : ''}

Output WAJIB berupa JSON murni dengan format:
{
  "title": "Judul materi yang menarik dan ramah anak",
  "gradeLevel": "${gradeLevel || 'Kelas 3 SD'}",
  "difficulty": "${difficulty || 'Sedang'}",
  "explanationLanguage": "Bahasa Indonesia",
  "teacherNotes": "${teacherNotes || ''}",
  "vocabulary": [
    { "id": "v1", "english": "swim", "indonesian": "berenang", "pronunciationHintId": "swim", "emoji": "🏊", "category": "Aktivitas" }
  ],
  "sentencePatterns": [
    { "id": "p1", "pattern": "I can + [action]", "example": "I can swim.", "meaningId": "Saya bisa berenang." }
  ],
  "sampleSentences": [
    { "id": "s1", "english": "A fish can swim.", "meaningId": "Seekor ikan bisa berenang." }
  ],
  "dialogues": [
    { "id": "d1", "speakerA": "Can you swim?", "speakerB": "Yes, I can!", "meaningId": "Bisakah kamu berenang? - Ya, saya bisa!" }
  ],
  "grammarNotes": [
    "Setelah can, kata kerja bentuk dasar tanpa -ing."
  ]
}`;

    const promptText = `Berikut adalah materi yang perlu dianalisis:
${text ? `\n--- TEKS MATERI ---\n${text}\n` : ''}
${topic ? `\n--- TOPIK MATERI ---\n${topic}\n` : ''}
${teacherNotes ? `\n--- CATATAN GURU ---\n${teacherNotes}\n` : ''}
Buatkan Bank Materi yang terstruktur dan ramah anak.`;

    parts.push({ text: promptText });

    const response = await callGeminiWithRetryAndFallback(ai, {
      contents: { parts },
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: 'application/json',
      },
    });

    const outputText = response.text || '{}';
    const parsedData = JSON.parse(outputText.trim());
    return res.json(parsedData);
  } catch (error: any) {
    console.error('Error analyzing material:', error);
    return res.status(500).json({
      error: formatGeminiError(error),
    });
  }
});

// 2. Expand vocabulary (Lengkapi dengan AI)
app.post('/api/gemini/expand-material', async (req: Request, res: Response) => {
  try {
    const customKey = req.headers['x-gemini-api-key'] as string | undefined;
    const ai = getGeminiClient(customKey);
    const { materialBank, count = 5 } = req.body;

    const existingVocab = materialBank.vocabulary.map((v: any) => v.english).join(', ');

    const prompt = `Sebagai guru bahasa Inggris SD di Indonesia, tambahkan ${count} kosakata baru yang sejenis, relevan, dan setingkat untuk topik "${materialBank.title}" (${materialBank.gradeLevel}).
Kosakata yang sudah ada: ${existingVocab}.
Jangan masukkan kosakata yang sudah ada.
Berikan dalam JSON array of objects:
[
  {
    "id": "v_ai_1",
    "english": "word",
    "indonesian": "arti kata",
    "pronunciationHintId": "cara baca gaya Indonesia",
    "emoji": "emoji",
    "category": "kategori",
    "isAiGenerated": true
  }
]`;

    const response = await callGeminiWithRetryAndFallback(ai, {
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
      },
    });

    const parsed = JSON.parse((response.text || '[]').trim());
    return res.json(parsed);
  } catch (error: any) {
    console.error('Error expanding material:', error);
    return res.status(500).json({ error: formatGeminiError(error) });
  }
});

// 3. Generate game questions for a specific game type
app.post('/api/gemini/generate-game', async (req: Request, res: Response) => {
  try {
    const customKey = req.headers['x-gemini-api-key'] as string | undefined;
    const ai = getGeminiClient(customKey);
    const { materialBank, gameType } = req.body;

    let instructions = '';
    let responseSchema: any = null;

    if (gameType === 'mcq') {
      instructions = `Buat TEPAT 10 soal pilihan ganda (mcq) untuk murid ${materialBank.gradeLevel}.
Setiap soal memiliki:
- prompt: teks pertanyaan dalam bahasa Inggris atau Indonesia (misal: "Look at the picture! What can you do?" atau "Apa arti kata 'reading'?")
- emoji: satu emoji ilustrasi
- options: TEPAT 3 pilihan jawaban (tanpa duplikasi)
- answerIndex: indeks pilihan yang benar (0, 1, atau 2)
- explanationId: satu kalimat penjelasan hangat dan ramah anak dalam bahasa Indonesia
- audioText: teks bahasa Inggris untuk dibacakan TTS
HANYA gunakan kosakata dan kalimat dari Bank Materi berikut:
${JSON.stringify(materialBank.vocabulary)}
${JSON.stringify(materialBank.sentencePatterns)}
${JSON.stringify(materialBank.sampleSentences)}`;

      responseSchema = {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            prompt: { type: Type.STRING },
            emoji: { type: Type.STRING },
            options: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            answerIndex: { type: Type.INTEGER },
            explanationId: { type: Type.STRING },
            audioText: { type: Type.STRING },
          },
          required: ['id', 'prompt', 'emoji', 'options', 'answerIndex', 'explanationId'],
        },
      };
    } else if (gameType === 'memory') {
      instructions = `Buat TEPAT 10 pasangan kartu ajaib (memory pairs) untuk murid ${materialBank.gradeLevel}.
Jenis pasangan:
- Pasangan kata Inggris dengan emoji & arti Indonesia
- Atau kata dasar dengan bentuk -ing / bentuk lain
- Atau kalimat dengan artinya
Setiap item memiliki:
- id: string
- a: { kind: "text" | "emoji", value: string, subtext?: string }
- b: { kind: "text" | "emoji", value: string, subtext?: string }
- speakText: teks bahasa Inggris yang diucapkan saat kartu dibuka
HANYA gunakan isi dari Bank Materi:
${JSON.stringify(materialBank.vocabulary)}
${JSON.stringify(materialBank.sampleSentences)}`;

      responseSchema = {
        type: Type.OBJECT,
        properties: {
          pairs: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                a: {
                  type: Type.OBJECT,
                  properties: {
                    kind: { type: Type.STRING },
                    value: { type: Type.STRING },
                    subtext: { type: Type.STRING },
                  },
                  required: ['kind', 'value'],
                },
                b: {
                  type: Type.OBJECT,
                  properties: {
                    kind: { type: Type.STRING },
                    value: { type: Type.STRING },
                    subtext: { type: Type.STRING },
                  },
                  required: ['kind', 'value'],
                },
                speakText: { type: Type.STRING },
              },
              required: ['id', 'a', 'b'],
            },
          },
        },
        required: ['pairs'],
      };
    } else if (gameType === 'speaking') {
      instructions = `Buat TEPAT 10 soal latihan berbicara (speaking) untuk murid ${materialBank.gradeLevel}.
Campurkan kata tunggal dan kalimat pendek (maks 6-7 kata).
Setiap soal memiliki:
- targetText: kata atau kalimat target bahasa Inggris
- meaningId: arti dalam bahasa Indonesia
- pronunciationHintId: panduan cara baca gaya Indonesia (misal: "ai ken swim" untuk "I can swim.")
- emoji: emoji representatif
- acceptedVariants: array variasi transkrip yang diterima (misal: ["i cant fly", "i cannot fly"])
HANYA gunakan kosakata dan kalimat dari Bank Materi:
${JSON.stringify(materialBank.vocabulary)}
${JSON.stringify(materialBank.sampleSentences)}`;

      responseSchema = {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            targetText: { type: Type.STRING },
            meaningId: { type: Type.STRING },
            pronunciationHintId: { type: Type.STRING },
            emoji: { type: Type.STRING },
            acceptedVariants: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
          },
          required: ['id', 'targetText', 'meaningId', 'pronunciationHintId', 'emoji', 'acceptedVariants'],
        },
      };
    } else if (gameType === 'wordScramble') {
      instructions = `Buat TEPAT 10 soal susun huruf (wordScramble) untuk murid ${materialBank.gradeLevel}.
Setiap soal memiliki:
- answer: kata bahasa Inggris huruf kapital (misal: "SWIM", "READ", "KITCHEN")
- meaningId: arti dalam bahasa Indonesia
- emoji: emoji ilustrasi
Pilih 10 kata berbeda dari Bank Materi:
${JSON.stringify(materialBank.vocabulary)}`;

      responseSchema = {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            answer: { type: Type.STRING },
            meaningId: { type: Type.STRING },
            emoji: { type: Type.STRING },
          },
          required: ['id', 'answer', 'meaningId', 'emoji'],
        },
      };
    } else if (gameType === 'sentenceBuilder') {
      instructions = `Buat TEPAT 10 soal susun kalimat gerbong kereta (sentenceBuilder) untuk murid ${materialBank.gradeLevel}.
Setiap soal memiliki:
- meaningId: arti kalimat bahasa Indonesia
- words: array kata dalam urutan kalimat yang benar (misal: ["I", "can", "swim"])
- acceptedOrders: array dari susunan kata yang diterima (minimal 1 array yaitu urutan kata yang benar)
- emoji: emoji ilustrasi
HANYA gunakan pola dan kalimat dari Bank Materi:
${JSON.stringify(materialBank.sentencePatterns)}
${JSON.stringify(materialBank.sampleSentences)}`;

      responseSchema = {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            meaningId: { type: Type.STRING },
            words: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            acceptedOrders: {
              type: Type.ARRAY,
              items: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
            },
            emoji: { type: Type.STRING },
          },
          required: ['id', 'meaningId', 'words', 'acceptedOrders', 'emoji'],
        },
      };
    } else if (gameType === 'listening') {
      instructions = `Buat TEPAT 10 soal mendengar (listening) untuk murid ${materialBank.gradeLevel}.
Setiap soal memiliki:
- audioText: kalimat/kata bahasa Inggris yang akan dibacakan TTS
- promptDisplay: instruksi pertanyaan (misal: "Dengarkan suaranya! Pilih gambar yang cocok:" atau pertanyaan terkait)
- options: array 3 sampai 4 pilihan (bisa berisi emoji dan text)
- answerIndex: indeks pilihan yang benar (0, 1, 2, atau 3)
- explanationId: penjelasan bahasa Indonesia singkat
HANYA gunakan Bank Materi:
${JSON.stringify(materialBank.vocabulary)}
${JSON.stringify(materialBank.sampleSentences)}`;

      responseSchema = {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            audioText: { type: Type.STRING },
            promptDisplay: { type: Type.STRING },
            options: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  emoji: { type: Type.STRING },
                  text: { type: Type.STRING },
                },
              },
            },
            answerIndex: { type: Type.INTEGER },
            explanationId: { type: Type.STRING },
          },
          required: ['id', 'audioText', 'options', 'answerIndex', 'explanationId'],
        },
      };
    } else if (gameType === 'fillBlank') {
      instructions = `Buat TEPAT 10 soal isi titik-titik kalimat rumpang (fillBlank) untuk murid ${materialBank.gradeLevel}.
Gunakan tanda "___" di tempat kata yang hilang.
Setiap soal memiliki:
- sentenceWithBlank: contoh "I can ___." atau "She ___ eating."
- options: 2 sampai 3 pilihan kata (misal: ["swim", "swimming"])
- answerIndex: indeks jawaban yang benar
- meaningId: arti kalimat dalam bahasa Indonesia
- explanationId: penjelasan tata bahasa ramah anak
- emoji: emoji representatif
HANYA gunakan materi dari Bank Materi:
${JSON.stringify(materialBank.vocabulary)}
${JSON.stringify(materialBank.sentencePatterns)}
${JSON.stringify(materialBank.grammarNotes)}`;

      responseSchema = {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            sentenceWithBlank: { type: Type.STRING },
            options: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            answerIndex: { type: Type.INTEGER },
            meaningId: { type: Type.STRING },
            explanationId: { type: Type.STRING },
            emoji: { type: Type.STRING },
          },
          required: ['id', 'sentenceWithBlank', 'options', 'answerIndex', 'meaningId', 'explanationId', 'emoji'],
        },
      };
    } else if (gameType === 'spotError') {
      instructions = `Buat TEPAT 10 soal detektif benar/salah (spotError) untuk murid ${materialBank.gradeLevel}.
Kira-kira 5 soal BENAR (isCorrect: true) dan 5 soal SALAH (isCorrect: false).
Soal yang salah harus menjebak kesalahan umum anak SD (contoh: "I can swimming" vs "I can swim", "He are playing" vs "He is playing", "a elephant" vs "an elephant").
Setiap soal memiliki:
- sentence: kalimat yang diperiksa
- isCorrect: boolean
- correctedSentence: kalimat yang benar secara tata bahasa
- fixOptions: TEPAT 2 pilihan perbaikan (misal: ["I can swim.", "I can swimming."])
- fixCorrectIndex: indeks jawaban perbaikan yang benar (biasanya 0)
- explanationId: penjelasan detektif dalam bahasa Indonesia ramah anak
- emoji: emoji representatif
HANYA gunakan Bank Materi:
${JSON.stringify(materialBank.vocabulary)}
${JSON.stringify(materialBank.sentencePatterns)}
${JSON.stringify(materialBank.grammarNotes)}`;

      responseSchema = {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            sentence: { type: Type.STRING },
            isCorrect: { type: Type.BOOLEAN },
            correctedSentence: { type: Type.STRING },
            fixOptions: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            fixCorrectIndex: { type: Type.INTEGER },
            explanationId: { type: Type.STRING },
            emoji: { type: Type.STRING },
          },
          required: ['id', 'sentence', 'isCorrect', 'correctedSentence', 'fixOptions', 'explanationId', 'emoji'],
        },
      };
    }

    const response = await callGeminiWithRetryAndFallback(ai, {
      contents: instructions,
      config: {
        systemInstruction: `Kamu adalah guru bahasa Inggris SD berpengalaman yang membuat soal game untuk anak kelas ${materialBank.gradeLevel} di Indonesia. Soal harus ramah anak, tegas, tidak ambigu, dan HANYA menggunakan isi dari Bank Materi.`,
        responseMimeType: 'application/json',
        responseSchema: responseSchema,
      },
    });

    const parsed = JSON.parse((response.text || '{}').trim());
    return res.json(parsed);
  } catch (error: any) {
    console.error(`Error generating game ${req.body.gameType}:`, error);
    return res.status(500).json({ error: formatGeminiError(error) });
  }
});

// Mount Vite or serve static files
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    // In dev, mount Vite middlewares
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    // In production, serve dist folder
    app.use(express.static(path.join(__dirname, 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(PORT, () => {
    console.log(`Owly Game Maker Server running on port ${PORT}`);
  });
}

startServer();
