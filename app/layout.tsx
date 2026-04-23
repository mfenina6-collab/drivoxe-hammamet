import type { Metadata } from 'next';
import './globals.css';
import { LangProvider } from '@/providers/LangContext';
import LayoutShell from '@/components/LayoutShell';

export const metadata: Metadata = {
  title: 'Drivoxe — Premium Car Rental in Hammamet, Tunisia',
  description: 'Rent your dream car in Hammamet. Sports cars, SUVs, sedans and more.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <LangProvider>
          <LayoutShell>{children}</LayoutShell>
        </LangProvider>
      </body>
    </html>
  );
}
