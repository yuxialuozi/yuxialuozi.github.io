import type { APIRoute } from 'astro';
import { getPublishedPosts, htmlToText, isoDate, postHref } from '../lib/posts';

export const GET: APIRoute = async () => {
  const posts = await getPublishedPosts();
  const body = posts.map((post) => ({
    title: post.data.title,
    description: post.data.description,
    category: post.data.category,
    tags: post.data.tags,
    date: isoDate(post.data.date),
    url: postHref(post),
    text: htmlToText(post.rendered?.html ?? ''),
  }));

  return new Response(JSON.stringify(body), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
    },
  });
};
