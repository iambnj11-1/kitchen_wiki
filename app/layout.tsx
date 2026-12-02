import '@fontsource-variable/dm-sans'
import '@fontsource-variable/fraunces'
import type { Metadata, Viewport } from 'next'
import './globals.css'
import { RegisterSW } from '@/components/register-sw'

export const metadata: Metadata = {
  title: 'Kitchen Wiki — Good food, no fuss',
  description: 'A friendly recipe box for Tex-Mex favorites, cozy comfort food, and everything in between.',
  generator: 'v0.app',
  icons: {
    icon: [
      {
        url: '/icon-light-32x32.png',
        media: '(prefers-color-scheme: light)',
      },
      {
        url: '/icon-dark-32x32.png',
        media: '(prefers-color-scheme: dark)',
      },
      {
        url: '/icon.svg',
        type: 'image/svg+xml',
      },
    ],
    apple: '/apple-icon.png',
  },
}

export const viewport: Viewport = {
  colorScheme: 'light dark',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: 'white' },
    { media: '(prefers-color-scheme: dark)', color: 'black' },
  ],
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className="bg-background">
      <body className="font-sans antialiased">
        {children}
        <RegisterSW />
      </body>
    </html>
  )
}
