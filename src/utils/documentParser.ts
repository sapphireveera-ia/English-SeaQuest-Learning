// Document & Image Parser for SeaQuest English
// Supports client-side .docx (via mammoth), .txt, and multimodal base64 for PDF and Images

// Declare mammoth module type fallback if needed
// @ts-ignore
import mammoth from 'mammoth';

export interface ParsedFileInput {
  name: string;
  type: 'text' | 'image' | 'pdf';
  mimeType: string;
  textContent?: string;
  base64Data?: string; // for PDF or images
  size: number;
}

export async function parseUploadedFile(file: File): Promise<ParsedFileInput> {
  const maxSize = 15 * 1024 * 1024; // 15MB limit
  if (file.size > maxSize) {
    throw new Error(
      `File "${file.name}" terlalu besar (${Math.round(file.size / 1024 / 1024)}MB). Maksimal 15MB. Silakan pisahkan dokumen menjadi beberapa bagian.`
    );
  }

  const fileName = file.name.toLowerCase();

  // 1. Plain text (.txt)
  if (fileName.endsWith('.txt') || file.type === 'text/plain') {
    const text = await file.text();
    return {
      name: file.name,
      type: 'text',
      mimeType: 'text/plain',
      textContent: text,
      size: file.size,
    };
  }

  // 2. Microsoft Word (.docx)
  if (
    fileName.endsWith('.docx') ||
    file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ) {
    try {
      const arrayBuffer = await file.arrayBuffer();
      // mammoth parses word docx directly in the browser
      const result = await mammoth.extractRawText({ arrayBuffer });
      return {
        name: file.name,
        type: 'text',
        mimeType: 'text/plain',
        textContent: result.value || '',
        size: file.size,
      };
    } catch (err: any) {
      throw new Error(`Gagal membaca file Word "${file.name}": ${err.message || 'Format tidak valid'}.`);
    }
  }

  // 3. PDF document (.pdf)
  if (fileName.endsWith('.pdf') || file.type === 'application/pdf') {
    const base64 = await fileToBase64(file);
    return {
      name: file.name,
      type: 'pdf',
      mimeType: 'application/pdf',
      base64Data: base64,
      size: file.size,
    };
  }

  // 4. Images (.png, .jpg, .jpeg, .webp)
  if (
    fileName.endsWith('.jpg') ||
    fileName.endsWith('.jpeg') ||
    fileName.endsWith('.png') ||
    fileName.endsWith('.webp') ||
    file.type.startsWith('image/')
  ) {
    const base64 = await fileToBase64(file);
    const mime = file.type || (fileName.endsWith('.png') ? 'image/png' : 'image/jpeg');
    return {
      name: file.name,
      type: 'image',
      mimeType: mime,
      base64Data: base64,
      size: file.size,
    };
  }

  throw new Error(
    `Format file "${file.name}" belum didukung. Gunakan file PDF, Gambar (JPG/PNG), Word (.docx), atau Teks (.txt).`
  );
}

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      // remove data:mime;base64, prefix
      const base64Data = result.split(',')[1] || result;
      resolve(base64Data);
    };
    reader.onerror = (error) => reject(error);
    reader.readAsDataURL(file);
  });
}
