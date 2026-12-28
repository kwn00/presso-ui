import { findPage, pages, pageText } from '../../../../content';
import { langs, type Lang } from '../../../../content/types';
export const dynamic = 'force-static';
export const dynamicParams = false;
export const generateStaticParams = () => langs.flatMap((lang) => pages.map((page) => ({ lang, slug: page.path.split('/') })));
export async function GET(_: Request, { params }: { params: Promise<{ lang: string; slug: string[] }> }) {
  const { lang, slug } = await params;
  const page = findPage(slug);
  if (!page) return new Response('Not found', { status: 404 });
  return new Response(pageText(page, lang as Lang), { headers: { 'content-type': 'text/markdown; charset=utf-8' } });
}
