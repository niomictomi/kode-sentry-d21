import * as path from 'path';
import * as dotenv from 'dotenv';
import fetch from 'node-fetch';

const envPath = path.resolve(__dirname, '../.env');
dotenv.config({ path: envPath });

const OPENAI_API_KEY = process.env.OPENAI_API_KEY;

if (!OPENAI_API_KEY) {
  throw new Error("❌ API key GPT tidak ditemukan. Pastikan file .env berisi OPENAI_API_KEY");
}

export interface ReviewItem {
  line: number;
  kerentanan: string;
  penjelasan: string;
  jenis_kerentanan: string;
  saran: string;
  contoh_perbaikan?: string;
}

export async function getSecureReviewFromAI(code: string): Promise<ReviewItem[]> {
  const prompt = `
Kamu adalah pakar keamanan siber profesional dan instruktur secure coding. Tugas kamu sebagai berikut.

1. Analisis setiap baris dari kode sumber yang diberikan.
2. Identifikasi semua potensi kerentanan keamanan.
3. Menjelaskan risiko dari kerentanan yang dideteksi. 
4. Kaitkan kerentanannya dengan jenis kerentanan di OWASP dan CWE.
5. Memberikan **rekomendasi perbaikan** dalam bentuk **kode yang aman** (secure coding).
6. Hasilkan output dalam bentuk JSON berikut:

\`\`\`json
[
  {
    "line": nomor baris (angka, isi 0 jika tidak diketahui),
    "kerentanan": "nama kerentanan",
    "penjelasan": "mengapa ini berbahaya",
    "jenis_kerentanan": "jenis kerentanan di OWASP dan CWE",
    "saran": "deskripsi singkat secure coding",
    "contoh_perbaikan": "contoh kode aman (hanya secure coding tanpa penjelasan)"
  }
]
\`\`\`

Jangan tambahkan penjelasan di luar blok JSON.

Kode yang dianalisis:
\`\`\`
${code}
\`\`\`
`;

  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${OPENAI_API_KEY}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model: "gpt-4",
      messages: [
        { role: "system", content: "Kamu adalah asisten keamanan kode profesional. Fokus pada secure coding." },
        { role: "user", content: prompt }
      ],
      temperature: 0.2,
      max_tokens: 1000
    })
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`❌ API Error: ${response.status} ${error}`);
  }

  const data = await response.json();

  const content = data.choices[0].message.content.trim();

  // Coba ekstrak blok JSON dari dalam triple backtick
  const jsonMatch = content.match(/```json\s*([\s\S]*?)\s*```/i);

  if (!jsonMatch) {
    throw new Error("❌ Tidak ditemukan blok JSON di dalam respons GPT. Respons:\n" + content);
  }

  const jsonText = jsonMatch[1];

  try {
    const parsed = JSON.parse(jsonText);
    if (!Array.isArray(parsed)) throw new Error("Bukan array");
    return parsed;
  } catch (err) {
    throw new Error("❌ Gagal parsing JSON dari blok. Cek formatnya.\nRespons:\n" + jsonText);
  }

}
