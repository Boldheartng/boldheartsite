import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { HeartCrack, Home, ArrowRight } from 'lucide-react'

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#FBFBFC] flex items-center justify-center p-4 relative overflow-hidden">
      
      {/* --- BACKGROUND DECORATION --- */}
      <div className="absolute inset-0 opacity-5 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>
      
      <div className="absolute top-0 left-0 w-full h-1 bg-linear-to-r from-transparent via-[#137fec] to-transparent opacity-50"></div>
      
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-125 h-125 bg-blue-100 rounded-full blur-[100px] opacity-50 pointer-events-none"></div>

      <div className="relative z-10 max-w-lg w-full text-center">
        
        {/* ICON */}
        <div className="mx-auto h-24 w-24 bg-white rounded-3xl shadow-xl shadow-blue-100 flex items-center justify-center mb-8 rotate-3 transition-transform hover:rotate-0 duration-500">
           <HeartCrack className="h-10 w-10 text-[#137fec]" />
        </div>

        {/* TEXT */}
        <h1 className="text-8xl font-black text-slate-900 mb-2 tracking-tighter">404</h1>
        <h2 className="text-2xl font-bold text-slate-800 mb-4">Emergency! Page Not Found</h2>
        <p className="text-slate-500 mb-8 leading-relaxed">
          It seems the page you are looking for has been moved, deleted, or possibly never existed. Let's get you back to safety.
        </p>

        {/* ACTIONS */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
           <Link href="/">
              <Button className="h-12 px-8 rounded-xl bg-[#137fec] hover:bg-blue-600 text-white font-bold shadow-lg shadow-blue-200 transition-all hover:-translate-y-1">
                 <Home className="mr-2 h-4 w-4" /> Return Home
              </Button>
           </Link>
           <Link href="/contact">
              <Button variant="outline" className="h-12 px-8 rounded-xl border-slate-200 text-slate-600 font-bold hover:bg-white hover:text-[#137fec]">
                 Contact Support <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
           </Link>
        </div>

        {/* HELPFUL LINKS */}
        <div className="mt-12 pt-8 border-t border-slate-200/60">
           <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Popular Destinations</p>
           <div className="flex flex-wrap justify-center gap-2">
              {['Training Directory', 'Upcoming Events', 'Find My Ticket', 'Latest News'].map((item) => {
                 // Dynamic Link Logic
                 const href = item === 'Find My Ticket' 
                    ? '/events/find-ticket' 
                    : `/${item.toLowerCase().replace(/ /g, '-')}`;

                 return (
                    <Link key={item} href={href} className="px-4 py-2 bg-white border border-slate-100 rounded-lg text-xs font-bold text-slate-600 hover:text-[#137fec] hover:border-blue-100 transition-colors shadow-sm">
                        {item}
                    </Link>
                 )
              })}
           </div>
        </div>

      </div>
    </div>
  )
}