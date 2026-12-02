import { getCollection, type CollectionEntry } from 'astro:content';

export type BlogPost = CollectionEntry<'blog'>;

export type Heading = {
  depth: number;
  slug: string;
  text: string;
};

export type ReadingStats = {
  englishWords: number;
  chineseCharacters: number;
  characters: number;
  minutes: number;
};

export async function getPublishedPosts(): Promise<BlogPost[]> {
  const posts = await getCollection('blog', ({ data }) => !data.draft || import.meta.env.DEV);
  return posts.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

export function postHref(post: BlogPost): string {
  return `/blog/${post.id}/`;
}

export function formatDate(date: Date): string {
  return date.toISOString().slice(0, 10).replaceAll('-', '.');
}

export function isoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function slugify(value: string): string {
  return value
    .normalize('NFKC')
    .trim()
    .toLowerCase()
    .replace(/[^\p{Letter}\p{Number}]+/gu, '-')
    .replace(/^-+|-+$/g, '');
}

export function categoryHref(category: string): string {
  return `/categories/${encodeURIComponent(slugify(category))}/`;
}

export function tagHref(tag: string): string {
  return `/tags/${encodeURIComponent(slugify(tag))}/`;
}

export function collectCategories(posts: BlogPost[]): Map<string, BlogPost[]> {
  const categories = new Map<string, BlogPost[]>();
  for (const post of posts) {
    const group = categories.get(post.data.category) ?? [];
    group.push(post);
    categories.set(post.data.category, group);
  }
  return categories;
}

export function collectTags(posts: BlogPost[]): Map<string, BlogPost[]> {
  const tags = new Map<string, BlogPost[]>();
  for (const post of posts) {
    for (const tag of post.data.tags) {
      const group = tags.get(tag) ?? [];
      group.push(post);
      tags.set(tag, group);
    }
  }
  return tags;
}

function decodeEntities(value: string): string {
  const named: Record<string, string> = {
    amp: '&',
    apos: "'",
    gt: '>',
    lt: '<',
    nbsp: ' ',
    quot: '"',
  };

  return value
    .replace(/&#x([0-9a-f]+);/gi, (_, hex: string) => String.fromCodePoint(Number.parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, decimal: string) => String.fromCodePoint(Number(decimal)))
    .replace(/&([a-z]+);/gi, (entity, name: string) => named[name.toLowerCase()] ?? entity);
}

export function htmlToText(html: string): string {
  return decodeEntities(
    html
      .replace(/<(script|style)[^>]*>[\s\S]*?<\/\1>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim(),
  );
}

export function getReadingStats(html: string): ReadingStats {
  const text = htmlToText(html);
  const chineseCharacters = [...(text.match(/\p{Script=Han}/gu) ?? [])].length;
  const englishWords = (text.match(/[A-Za-z]+(?:['’\-][A-Za-z]+)*/g) ?? []).length;
  const characters = [...text.replace(/\s+/g, '')].length;
  const minutes = Math.max(1, Math.ceil(englishWords / 220 + chineseCharacters / 450));

  return { englishWords, chineseCharacters, characters, minutes };
}
