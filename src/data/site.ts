export const SITE = {
  title: 'yuxialuozi',
  description: 'A developer exploring Linux, Backend and AI.',
  author: 'yuxialuozi',
  url: 'https://yuxialuozi.github.io',
  github: 'https://github.com/yuxialuozi',
  nav: [
    { label: 'Home', href: '/' },
    { label: 'Blog', href: '/blog/' },
    { label: 'Projects', href: '/projects/' },
    { label: 'About', href: '/about/' },
  ],
} as const;

export const CATEGORY_ORDER = ['Linux', 'Backend', 'AI', 'Projects', 'Notes'] as const;

export const POSTS_PER_PAGE = 3;
