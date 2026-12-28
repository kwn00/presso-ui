import { indexText } from '../../content';
export const dynamic = 'force-static';
export const GET = () => new Response(indexText('en'), { headers: { 'content-type': 'text/plain; charset=utf-8' } });
