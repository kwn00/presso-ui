import { indexText } from '../../../content';
import { langs, type Lang } from '../../../content/types';
export const dynamic = 'force-static';
export const dynamicParams = false;
export const generateStaticParams = () => langs.map((lang) => ({ lang }));
export const GET = async (_: Request, { params }: { params: Promise<{ lang: string }> }) => new Response(indexText((await params).lang as Lang), { headers: { 'content-type': 'text/plain; charset=utf-8' } });
