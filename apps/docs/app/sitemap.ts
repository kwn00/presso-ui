import type { MetadataRoute } from 'next';
import { pages, site } from '../content';
import { langs } from '../content/types';
export default function sitemap(): MetadataRoute.Sitemap {
  return ['', ...pages.map((page) => `/${page.path}`)].flatMap((path) => langs.map((lang) => ({
    url: `${site}/${lang}${path}`, alternates: { languages: { ko: `${site}/ko${path}`, en: `${site}/en${path}` } },
  })));
}
