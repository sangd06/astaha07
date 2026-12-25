import './globals.css';
import Link from 'next/link';
import type { ReactNode } from 'react';
export const metadata = { title: 'Astaha07', description: 'Крипто-аналитика' };
export default function Layout({ children }: { children: ReactNode }) {
  return <html lang="ru"><body><header><Link href="/">ASTAHA07</Link></header><main>{children}</main></body></html>;
}
