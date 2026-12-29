import './globals.css'
import type { Metadata, Viewport } from 'next'
import Shell from '../components/Shell'
import { boot } from '../lib/boot'
import { mouse } from '../lib/mouse'
import { person, SITE } from '../lib/seo'

export const metadata: Metadata = { metadataBase: new URL(SITE), title: 'Adhithyan Sivakumar' }
export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#0b0a09' }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <style dangerouslySetInnerHTML={{ __html: mouse }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: person }} />
      </head>
      <body>
        <Shell />
        <script dangerouslySetInnerHTML={{ __html: boot }} />
        {children}
      </body>
    </html>
  )
}
