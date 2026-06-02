import type { Metadata } from 'next'
import { Public_Sans } from 'next/font/google' // Using Public Sans as per your design
import './globals.css'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'

// Setup Font
const publicSans = Public_Sans({ 
  subsets: ['latin'],
  variable: '--font-public-sans',
})

export const metadata: Metadata = {
  title: 'BoldHeart Care | Professional Caregiving & Training',
  description: 'Compassionate care services and certified caregiver training in Nigeria.',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <body className={`${publicSans.variable} font-sans min-h-screen flex flex-col antialiased bg-slate-50`}>
        <Header />
        <main className="flex-1">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  )
}