import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Spectral | SoniqAudio',
  description: 'Open-source waveform playground by SoniqAudio.',
};

const RootLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
};

export default RootLayout;
