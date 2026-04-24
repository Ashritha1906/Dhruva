import type { Metadata } from 'next'
import './globals.css'
import Navbar from '@/components/Navbar'
import { AuthProvider } from '@/context/AuthContext'

export const metadata: Metadata = {
  title: 'Dhruva — AI Justice & Governance Platform',
  description: 'AI-powered platform empowering citizens with legal guidance, complaint reporting, and governance transparency.',
  keywords: 'legal aid, complaint, governance, corruption, FIR, consumer rights, India',
  openGraph: {
    title: 'Dhruva',
    description: 'AI-Powered Justice & Governance Intelligence Platform',
    type: 'website',
  }
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>
          <Navbar />
          <main>{children}</main>
        </AuthProvider>
      </body>
    </html>
  )
}
