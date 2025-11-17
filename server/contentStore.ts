import fs from 'fs/promises';
import path from 'path';

const CONTENT_PATH = path.resolve(process.cwd(), 'server', 'content.json');

export type Content = Record<string, any>;

const defaultContent: Content = {
  hero: {
    title: 'Belajar Menjadi Lebih Mudah',
    subtitle: 'Bimbingan belajar untuk semua jenjang',
    ctaText: 'Daftar Sekarang',
  },
  benefits: [],
  teachingFields: [],
  studentLevels: [],
  howToJoin: { steps: [] },
  testimonials: [],
  registration: { title: '', description: '' },
  footer: { text: '' },
};

export async function readContent(): Promise<Content> {
  try {
    const data = await fs.readFile(CONTENT_PATH, 'utf-8');
    return JSON.parse(data);
  } catch (e) {
    // initialize file if not exists
    await writeContent(defaultContent);
    return defaultContent;
  }
}

export async function writeContent(content: Content): Promise<void> {
  await fs.writeFile(CONTENT_PATH, JSON.stringify(content, null, 2), 'utf-8');
}

export function mergeContent(current: Content, incoming: Content): Content {
  // shallow merge per top-level key to preserve unspecified sections
  const merged: Content = { ...current };
  Object.keys(incoming).forEach((key) => {
    merged[key] = incoming[key];
  });
  return merged;
}
