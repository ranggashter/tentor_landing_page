import { getDb } from './db';

export type Content = Record<string, any>;

const defaultContent: Content = {
  hero: {
    title: 'Belajar Menjadi Lebih Mudah',
    subtitle: 'Bimbingan belajar untuk semua jenjang',
    ctaText: 'Daftar Sekarang',
    imageUrl: 'https://images.pexels.com/photos/5212345/pexels-photo-5212345.jpeg?auto=compress&cs=tinysrgb&w=800',
    brandName: 'BimbelCerdas',
    highlightCountText: '1000+',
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
  const db = await getDb();
  const row = await db.get<{ data: string }>('SELECT data AS data FROM content WHERE id = 1');
  try {
    const parsed = JSON.parse(row?.data || '{}');
    return { ...defaultContent, ...parsed };
  } catch {
    return { ...defaultContent };
  }
}

export async function writeContent(content: Content): Promise<void> {
  const db = await getDb();
  const data = JSON.stringify(content);
  await db.run('UPDATE content SET data = ? WHERE id = 1', data);
}

export function mergeContent(current: Content, incoming: Content): Content {
  const merged: Content = { ...current };
  Object.keys(incoming).forEach((key) => {
    merged[key] = incoming[key];
  });
  return merged;
}
