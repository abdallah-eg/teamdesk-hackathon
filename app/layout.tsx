import type { Metadata } from 'next';
import { copyFor, dirFor } from '@/lib/copy';
import { readLocale } from '@/lib/locale';
import './globals.css';

export async function generateMetadata(): Promise<Metadata> {
  const copy = copyFor(await readLocale());
  return { title: copy.app.title, description: copy.app.description };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const locale = await readLocale();
  return (
    <html lang={locale} dir={dirFor(locale)}>
      <body>{children}</body>
    </html>
  );
}
