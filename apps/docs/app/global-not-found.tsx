import type { Metadata } from 'next';
import '@presso-ui/css';
import './docs.css';

export const metadata: Metadata = { title: 'Not found | Presso' };
export default function NotFound() {
  return (
    <html lang="en" data-ps-theme="auto">
      <body className="ps">
        <main className="lost"><h1>404</h1><p lang="ko">찾는 페이지가 없어요. 주소가 바뀌었을 수 있어요.</p><p>There is no page here. It may have moved.</p>
          <p className="ps-row"><a className="ps-btn" href="/ko" lang="ko">처음으로</a><a className="ps-btn ps-solid" href="/en">Go home</a></p></main>
      </body>
    </html>
  );
}
