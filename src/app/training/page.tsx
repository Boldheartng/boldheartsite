import { createClient } from '@/utils/supabase/server'
import { Button } from '@/components/ui/button'
import { CheckCircle2 } from 'lucide-react'
import Link from 'next/link'
import TrainingInteractiveGrid from '@/components/training/TrainingInteractiveGrid'

// FORCE REFRESH: Bypasses Next.js caching to resolve the "Supabase Pulse" empty data issue
export const revalidate = 0;

export default async function TrainingPage() {
  const supabase = await createClient()

  // 1. Fetch Categories for the Dropdown
  const { data: categories } = await supabase
    .from('activity_categories')
    .select('*')
    .order('name')

  // 2. Fetch Active Trainings (Schema match: is_active = true)
  const { data: trainings, error } = await supabase
    .from('trainings')
    .select('*, activity_categories(name)')
    .eq('is_active', true) 
    .order('is_featured', { ascending: false })
    .order('created_at', { ascending: false })

  if (error) {
    console.error("Error fetching trainings:", error)
  }

  return (
    <div className="flex flex-col min-h-screen bg-[#FBFBFC] font-sans">
      
      {/* 1. PREMIUM HERO SECTION (Server Rendered) */}
      <section className="relative w-full pt-28 pb-40 bg-[#111418] flex items-center justify-center overflow-hidden text-center border-b border-slate-800">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-3/4 h-3/4 bg-[#137fec] opacity-10 blur-[120px] rounded-full pointer-events-none"></div>

        <div className="container relative z-10 px-4 md:px-6">
          <span className="inline-flex items-center gap-2 py-1.5 px-4 rounded-full bg-blue-500/10 text-blue-300 border border-blue-500/20 font-bold tracking-wider uppercase text-[10px] mb-6 shadow-sm">
            <CheckCircle2 className="h-3.5 w-3.5" /> Professional Development
          </span>
          <h1 className="text-4xl font-black tracking-tight text-white sm:text-5xl md:text-6xl lg:text-7xl mb-6">
            Certification Hub
          </h1>
          <p className="text-lg text-slate-400 max-w-2xl mx-auto mb-0 leading-relaxed">
            Elevate your care skills with Nigeria's most comprehensive directory of certified healthcare professional development programs.
          </p>
        </div>
      </section>

      {/* 2. INTERACTIVE GRID (Client Rendered) */}
      <section className="container px-4 md:px-6 mx-auto pb-24">
        <TrainingInteractiveGrid 
          initialTrainings={trainings || []} 
          categories={categories || []} 
        />
      </section>

      {/* 3. CERTIFICATION BANNER (Server Rendered) */}
      <section className="bg-white py-24 border-t border-slate-100">
        <div className="container px-4 md:px-6 mx-auto">
           <div className="bg-[#111418] rounded-3xl p-8 md:p-16 flex flex-col lg:flex-row items-center justify-between gap-12 text-white relative overflow-hidden shadow-2xl">
             <div className="absolute top-0 right-0 w-96 h-96 bg-[#137fec] opacity-20 blur-[100px] rounded-full pointer-events-none transform translate-x-1/3 -translate-y-1/3"></div>
             
             <div className="relative z-10 max-w-2xl">
               <h2 className="text-3xl md:text-4xl font-black mb-6">Why Train With BoldHeart?</h2>
               <ul className="grid sm:grid-cols-2 gap-y-4 gap-x-8">
                 <li className="flex items-center gap-3">
                   <CheckCircle2 className="h-6 w-6 text-[#137fec] shrink-0" />
                   <span className="font-semibold text-slate-200">Internationally Recognized</span>
                 </li>
                 <li className="flex items-center gap-3">
                   <CheckCircle2 className="h-6 w-6 text-[#137fec] shrink-0" />
                   <span className="font-semibold text-slate-200">Hands-on Practical Sessions</span>
                 </li>
                 <li className="flex items-center gap-3">
                   <CheckCircle2 className="h-6 w-6 text-[#137fec] shrink-0" />
                   <span className="font-semibold text-slate-200">Expert Medical Instructors</span>
                 </li>
                 <li className="flex items-center gap-3">
                   <CheckCircle2 className="h-6 w-6 text-[#137fec] shrink-0" />
                   <span className="font-semibold text-slate-200">Job Placement Support</span>
                 </li>
               </ul>
             </div>
             
             <div className="relative z-10 shrink-0 w-full lg:w-auto">
               <Link href="/contact" className="block w-full">
                  <Button size="lg" className="w-full bg-[#137fec] text-white hover:bg-blue-600 font-bold h-16 px-10 shadow-xl transition-all">
                    Enquire Now
                  </Button>
               </Link>
             </div>
           </div>
        </div>
      </section>
    </div>
  )
}