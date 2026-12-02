import '@fontsource-variable/dm-sans'
import '@fontsource-variable/fraunces'
import type { Metadata, Viewport } from 'next'
import './globals.css'
import { RegisterSW } from '@/components/register-sw'

// Install-as-app bits only for the members build (no basePath); the public GitHub Pages build keeps its old icons.
const MEMBERS = !process.env.NEXT_PUBLIC_BASE_PATH

export const metadata: Metadata = {
  title: 'Kitchen Wiki — Good food, no fuss',
  description: 'A friendly recipe box for Tex-Mex favorites, cozy comfort food, and everything in between.',
  generator: 'v0.app',
  ...(MEMBERS
    ? {
        manifest: '/manifest.webmanifest',
        appleWebApp: { capable: true, title: 'Kitchen', statusBarStyle: 'default' as const },
      }
    : {}),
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
    apple: MEMBERS ? '/icons/apple-touch-icon.png' : '/apple-icon.png',
  },
}

export const viewport: Viewport = {
  colorScheme: 'light dark',
  themeColor: MEMBERS
    ? '#993c1d'
    : [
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
