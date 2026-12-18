import type { Metadata } from 'next';
import { LanguageProvider } from '@/components/providers/LanguageProvider';
import { ThemeProvider } from '@/components/providers/ThemeProvider';
import './globals.css';

export const metadata: Metadata = {
  title: 'Muhsin Academy | Arapça & İslami Bilimler Eğitim Platformu',
  description:
    'El-Arabiyyetü Beyne Yedeyk, İslami Bilimler müfredatı, önceden kayıtlı dersler ve LiveKit canlı sınıflar — Türkçe, Arapça, Özbekçe, Rusça ve İngilizce.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr" dir="ltr" data-theme="light" className="h-full antialiased">
      <body className="min-h-full flex flex-col theme-transition">
        <LanguageProvider>
          <ThemeProvider>{children}</ThemeProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
