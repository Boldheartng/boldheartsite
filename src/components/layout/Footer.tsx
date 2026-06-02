'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/utils/supabase/client'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { HeartPulse, Facebook, Twitter, Instagram, Linkedin, Send, Loader2 } from 'lucide-react'
import { toast } from 'sonner' // Import toast for feedback

export default function Footer() {
  const supabase = createClient()
  const [sections, setSections] = useState<Record<string, any[]>>({})
  
  // 1. Add State for Email and Loading
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const fetchFooter = async () => {
      const { data } = await supabase.from('footer_links').select('*').order('sort_order')
      if (data) {
        const grouped = data.reduce((acc: any, item) => {
            if (!acc[item.section]) acc[item.section] = []
            acc[item.section].push(item)
            return acc
        }, {})
        setSections(grouped)
      }
    }
    fetchFooter()
  }, [])

  // 2. Create the Subscribe Function
  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email) return toast.error("Please enter an email address")
    
    setLoading(true)

    // Insert into 'subscriptions' table
    const { error } = await supabase
        .from('subscriptions')
        .insert({ email })

    if (error) {
        if (error.code === '23505') { // Code for unique violation (duplicate email)
             toast.error("You are already subscribed!")
        } else {
             console.error(error)
             toast.error("Failed to subscribe. Please try again.")
        }
    } else {
        toast.success("Welcome to the community! Subscribed successfully.")
        setEmail('') // Clear input
    }
    setLoading(false)
  }

  return (
    <footer className="bg-[#111418] text-white pt-20 pb-10 overflow-hidden relative">
      
      <div className="absolute top-0 left-0 w-full h-px bg-linear-to-r from-transparent via-[#137fec] to-transparent opacity-50"></div>
      <div className="absolute -top-40 -right-40 w-96 h-96 bg-[#137fec] rounded-full blur-[150px] opacity-10 pointer-events-none"></div>

      <div className="container mx-auto px-4 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 mb-16">
          
          {/* 1. BRAND COLUMN */}
          <div className="lg:col-span-4 space-y-6">
            <Link href="/" className="flex items-center gap-2 group w-fit">
                <div className="h-10 w-10 bg-[#137fec] rounded-xl flex items-center justify-center text-white">
                   <HeartPulse className="h-6 w-6" />
                </div>
                <span className="text-2xl font-black tracking-tight text-white">
                  BoldHeart<span className="text-[#137fec]">.</span>
                </span>
            </Link>
            <p className="text-slate-400 leading-relaxed max-w-sm">
                Empowering healthcare professionals in Nigeria with world-class training, certification, and career development opportunities.
            </p>
            <div className="flex gap-4 pt-2">
                {[Facebook, Twitter, Instagram, Linkedin].map((Icon, i) => (
                    <a key={i} href="#" className="h-10 w-10 rounded-full bg-white/5 flex items-center justify-center text-slate-400 hover:bg-[#137fec] hover:text-white transition-all">
                        <Icon className="h-4 w-4" />
                    </a>
                ))}
            </div>
          </div>

          {/* 2. DYNAMIC LINKS COLUMNS */}
          <div className="lg:col-span-5 grid grid-cols-2 sm:grid-cols-3 gap-8">
            {Object.entries(sections).map(([sectionName, links]) => (
                <div key={sectionName}>
                    <h4 className="font-bold text-white mb-6 uppercase text-sm tracking-widest">{sectionName}</h4>
                    <ul className="space-y-4">
                        {links.map((link) => (
                            <li key={link.id}>
                                <Link href={link.path} className="text-slate-400 hover:text-[#137fec] transition-colors text-sm font-medium">
                                    {link.label}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </div>
            ))}
          </div>

          {/* 3. NEWSLETTER (FIXED) */}
          <div className="lg:col-span-3 space-y-6">
             <h4 className="font-bold text-white mb-6 uppercase text-sm tracking-widest">Stay Updated</h4>
             <p className="text-slate-400 text-sm mb-4">Get the latest training schedules and healthcare news delivered to your inbox.</p>
             
             {/* Form Connected to HandleSubscribe */}
             <form className="relative" onSubmit={handleSubscribe}>
                <Input 
                    type="email" 
                    placeholder="Enter email address"
                    disabled={loading}
                    value={email} // Controlled input
                    onChange={(e) => setEmail(e.target.value)} // Update state
                    className="bg-white/5 border-white/10 text-white placeholder:text-slate-500 h-12 pr-12 rounded-xl focus:border-[#137fec] focus:ring-1 focus:ring-[#137fec]"
                />
                <Button 
                    size="sm" 
                    type="submit" // Triggers onSubmit
                    disabled={loading}
                    className="absolute right-1 top-1 h-10 w-10 p-0 rounded-lg bg-[#137fec] hover:bg-blue-600 disabled:opacity-50"
                >
                    {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                </Button>
             </form>
          </div>

        </div>

        {/* --- BOTTOM BAR --- */}
        <div className="border-t border-white/10 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-slate-500 font-medium">
            <p>&copy; {new Date().getFullYear()} BoldHeart Care. All rights reserved.</p>
            <div className="flex gap-6">
                <Link href="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link>
                <Link href="/terms" className="hover:text-white transition-colors">Terms of Service</Link>
                <Link href="/cookies" className="hover:text-white transition-colors">Cookie Policy</Link>
            </div>
        </div>
      </div>
    </footer>
  )
}