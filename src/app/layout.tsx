import type { PropsWithChildren } from 'react';
import './globals.css';

export const metadata = {
  title: 'Aquarium Diary',
  description: 'Track your aquarium health and history',
};

export default function RootLayout({ children }: PropsWithChildren) {
  return (
    <html lang="en">
      <body className="min-h-screen font-sans antialiased text-gray-900 bg-white">
        {children}
      </body>
    </html>
  );
}
