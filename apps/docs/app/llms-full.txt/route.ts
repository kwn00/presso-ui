import { pages, pageText } from '../../content';
export const dynamic = 'force-static';
export const GET = () => new Response(pages.map((page) => pageText(page, 'en')).join('\n---\n\n'), { headers: { 'content-type': 'text/plain; charset=utf-8' } });
