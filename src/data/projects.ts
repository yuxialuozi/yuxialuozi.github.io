export type Project = {
  name: string;
  description: string;
  stack: string[];
  href?: string;
  repo?: string;
  image?: string;
};

export const projects: Project[] = [
  {
    name: 'Personal Blog',
    description:
      'A long-term technical notebook built around local Markdown writing, automatic deployment, and a distraction-free reading experience.',
    stack: ['Astro', 'TypeScript', 'Markdown', 'GitHub Pages'],
    href: 'https://yuxialuozi.github.io/',
    repo: 'https://github.com/yuxialuozi/yuxialuozi.github.io',
  },
];
