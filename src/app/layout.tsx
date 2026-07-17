
'use client';

import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { AppProvider } from '@/context/app-context';
import { ChatPanel } from '@/components/chat/chat-panel';

// Metadata cannot be exported from a client component.
// We can either move this to a server component or remove it for now.
// For simplicity, we will keep it but acknowledge this limitation in a real app.
// export const metadata: Metadata = {
//   title: 'Bridging Hands',
//   description: 'A community platform for seeking and offering help.',
// };

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="light">
      <head>
        <title>Bridging Hands</title>
        <meta
          name="description"
          content="A community platform for seeking and offering help."
        />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=PT+Sans:wght@400;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-background font-body antialiased">
        <AppProvider>
          {children}
          <Toaster />
          <ChatPanel />
        </AppProvider>
      </body>
    </html>
  );
}
