import { createClient } from '@/utils/supabase/server'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { GraduationCap, HeartHandshake, HelpCircle, MessageCircle } from 'lucide-react'

// 1. Define Data Shape
type FAQ = {
  id: string
  question: string
  answer: string
  category: string
}

// Helper to get icons for categories
const getCategoryIcon = (category: string) => {
  if (category.includes('Training')) return <GraduationCap className="h-6 w-6 text-[#137fec]" />
  if (category.includes('Care')) return <HeartHandshake className="h-6 w-6 text-[#137fec]" />
  return <HelpCircle className="h-6 w-6 text-[#137fec]" />
}

export default async function FAQPage() {
  const supabase = await createClient()

  // 2. Fetch Data
  const { data: faqs } = await supabase
    .from('faqs')
    .select('*')
    .order('display_order', { ascending: true })

  if (!faqs) return null

  // 3. Group Data
  const groupedFaqs = faqs.reduce((acc: Record<string, FAQ[]>, faq: any) => {
    const category = faq.category as string
    if (!acc[category]) acc[category] = []
    acc[category].push(faq as FAQ)
    return acc
  }, {} as Record<string, FAQ[]>)

  // Category Order
  const categories = ['Training & Certification', 'Care Services', ...Object.keys(groupedFaqs).filter(k => k !== 'Training & Certification' && k !== 'Care Services')]

  return (
    <div className="min-h-screen bg-slate-50 font-sans">
      
      {/* 1. HERO SECTION */}
      <section className="bg-white pt-24 pb-32 px-4 border-b border-slate-100 relative overflow-hidden">
        {/* Background Decorative Blob */}
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-96 h-96 bg-blue-50 rounded-full blur-3xl opacity-50 pointer-events-none" />
        
        <div className="container mx-auto text-center max-w-2xl relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 text-[#137fec] text-xs font-bold uppercase tracking-wider mb-6">
            <HelpCircle className="h-3 w-3" /> Help Center
          </div>
          <h1 className="text-4xl md:text-5xl font-black text-[#111418] mb-6 tracking-tight leading-tight">
            Frequently Asked Questions
          </h1>
          <p className="text-slate-500 text-lg leading-relaxed">
            Everything you need to know about our services, training programs, and certification process.
          </p>
        </div>
      </section>

      {/* 2. MAIN CONTENT (Overlapping the Hero) */}
      <section className="container mx-auto px-4 pb-24 -mt-16 relative z-20 max-w-4xl">
        <div className="space-y-10">
          
          {categories.map((category) => {
             if (!groupedFaqs[category]) return null;

             return (
              <div key={category} className="bg-white rounded-3xl p-8 md:p-10 shadow-xl shadow-slate-200/60 border border-slate-100">
                
                {/* Section Header */}
                <div className="flex items-center gap-4 mb-8 border-b border-slate-100 pb-6">
                  <div className="h-12 w-12 rounded-xl bg-blue-50 flex items-center justify-center shrink-0">
                    {getCategoryIcon(category)}
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-[#111418]">{category}</h2>
                    <p className="text-sm text-slate-400">Common questions about {category.toLowerCase()}</p>
                  </div>
                </div>
                
                {/* Accordion List */}
                <Accordion type="single" collapsible className="w-full space-y-4">
                  {groupedFaqs[category].map((faq: FAQ) => (
                    <AccordionItem 
                      key={faq.id} 
                      value={faq.id}
                      className="border border-slate-100 rounded-xl px-2 transition-all duration-200 hover:border-blue-100 data-[state=open]:bg-blue-50/30 data-[state=open]:border-[#137fec]/20"
                    >
                      {/* FIXED: The Tailwind class warning is resolved here */}
                      <AccordionTrigger className="text-left font-bold text-[#111418] hover:no-underline px-4 py-5 text-base md:text-lg data-[state=open]:text-[#137fec]">
                        {faq.question}
                      </AccordionTrigger>
                      <AccordionContent className="text-slate-600 text-base leading-relaxed px-4 pb-6 pt-0">
                        {faq.answer}
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </div>
             )
          })}
        </div>
      </section>

      {/* 3. CONTACT BANNER */}
      <section className="container mx-auto px-4 pb-24">
        <div className="max-w-4xl mx-auto bg-[#111418] rounded-3xl p-10 md:p-16 text-center relative overflow-hidden">
          {/* Subtle pattern */}
          <div className="absolute top-0 left-0 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10" />
          
          <div className="relative z-10">
            <div className="h-16 w-16 bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-6 text-white">
              <MessageCircle className="h-8 w-8" />
            </div>
            <h2 className="text-3xl font-black text-white mb-4">Can't find what you're looking for?</h2>
            <p className="text-slate-400 text-lg mb-8 max-w-xl mx-auto">
              Our team is here to help. Send us a message and we'll get back to you shortly.
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <Link href="/contact">
                <Button className="h-12 px-8 bg-[#137fec] hover:bg-blue-600 text-white font-bold text-base rounded-full transition-all">
                  Contact Support
                </Button>
              </Link>
              <Link href="mailto:hello@boldheartcare.com">
                 <Button variant="outline" className="h-12 px-8 bg-transparent text-white border-slate-700 hover:bg-slate-800 hover:text-white font-bold text-base rounded-full transition-all">
                  Email Us
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

    </div>
  )
}