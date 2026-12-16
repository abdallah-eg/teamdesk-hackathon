import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'TeamDesk — a live board for one contest team',
  description: 'Shared board for an ICPC team: five problem states, assignment, notes, a server-side timer and a change log.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
