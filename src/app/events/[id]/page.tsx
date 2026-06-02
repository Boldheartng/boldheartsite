import { createClient } from '@/utils/supabase/server'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Calendar, MapPin, Clock, CheckCircle2, User, Share2, ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import { notFound } from 'next/navigation'

export const revalidate = 0;

export default async function EventDetails({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  
  const supabase = await createClient()
  
  const { data: event } = await supabase
    .from('events')
    .select('*')
    .eq('id', id)
    .single()

  if (!event) return notFound()

  const date = new Date(event.event_date)
  
  const dateStr = date.toLocaleDateString(undefined, {weekday:'long', year:'numeric', month:'long', day:'numeric'})
  const timeStr = date.toLocaleTimeString(undefined, {hour:'2-digit', minute:'2-digit'})

  return (
    <div className="min-h-screen bg-slate-50 font-sans">
      
      {/* 1. HEADER / HERO */}
      <div className="relative bg-[#0b0d10] text-white py-20 lg:py-24 overflow-hidden">
        {event.image_url && (
           <div className="absolute inset-0 opacity-20 bg-cover bg-center blur-sm" style={{backgroundImage: `url('${event.image_url}')`}} />
        )}
        <div className="container px-4 relative z-10">
           <Link href="/events" className="inline-flex items-center text-slate-400 hover:text-white mb-6 font-bold text-sm transition-colors">
              <ArrowLeft className="h-4 w-4 mr-2" /> Back to Events
           </Link>
           
           <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-xs font-bold uppercase tracking-wider mb-6">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"/> Registration Open
           </div>
           
           <h1 className="text-3xl md:text-5xl font-black mb-6 leading-tight max-w-4xl">{event.title}</h1>
           
           <div className="flex flex-wrap gap-6 text-slate-300 font-medium">
              <span className="flex items-center gap-2"><Calendar className="h-5 w-5 text-[#137fec]" /> {dateStr}</span>
              <span className="flex items-center gap-2"><Clock className="h-5 w-5 text-[#137fec]" /> {timeStr}</span>
              <span className="flex items-center gap-2"><MapPin className="h-5 w-5 text-[#137fec]" /> {event.location}</span>
           </div>
        </div>
      </div>

      {/* 2. MAIN CONTENT GRID */}
      <div className="container px-4 py-12 grid lg:grid-cols-3 gap-12 -mt-10 relative z-20">
        
        {/* LEFT COLUMN: Content */}
        <div className="lg:col-span-2 space-y-8">
           
           {/* OVERVIEW CARD */}
           <section className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100">
              <h2 className="text-2xl font-bold text-[#111418] mb-4 border-l-4 border-[#137fec] pl-4">Event Overview</h2>
              <p className="text-slate-600 leading-relaxed text-lg">{event.description || event.summary}</p>
              
              <div className="mt-8 pt-8 border-t border-slate-100">
                 <h3 className="font-bold text-sm uppercase text-slate-400 mb-4">What's Included</h3>
                 <div className="grid sm:grid-cols-2 gap-4">
                    {['Certificate of Completion', 'Workshop Materials', 'Lunch & Networking', 'Hands-on Training'].map((item, i) => (
                        <div key={i} className="flex items-center gap-3 text-slate-700 font-medium">
                           <CheckCircle2 className="h-5 w-5 text-green-500 shrink-0" /> {item}
                        </div>
                    ))}
                 </div>
              </div>
           </section>

           {/* AGENDA */}
           {event.agenda && Array.isArray(event.agenda) && event.agenda.length > 0 && (
             <section className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100">
                <h2 className="text-2xl font-bold text-[#111418] mb-6 border-l-4 border-[#137fec] pl-4">Agenda</h2>
                <div className="space-y-6">
                   {event.agenda.map((item: any, i: number) => (
                      <div key={i} className="flex gap-4 group">
                         <div className="w-20 shrink-0 pt-1 text-sm font-bold text-[#137fec]">{item.time}</div>
                         <div className="pb-6 border-b border-slate-100 w-full group-last:border-0 group-last:pb-0">
                            <h4 className="font-bold text-[#111418] text-lg">{item.title}</h4>
                            <p className="text-slate-500 mt-1">{item.desc}</p>
                         </div>
                      </div>
                   ))}
                </div>
             </section>
           )}

           {/* SPEAKERS */}
           {event.speakers && Array.isArray(event.speakers) && event.speakers.length > 0 && (
             <section>
                <h2 className="text-2xl font-bold text-[#111418] mb-6">Featured Speakers</h2>
                <div className="grid sm:grid-cols-2 gap-6">
                   {event.speakers.map((sp: any, i: number) => (
                      <div key={i} className="bg-white p-6 rounded-2xl border border-slate-100 flex items-center gap-4 hover:shadow-md transition-shadow">
                         <div className="h-16 w-16 bg-slate-100 rounded-full overflow-hidden shrink-0 border-2 border-white shadow-sm">
                            {sp.image ? (
                                <img src={sp.image} className="w-full h-full object-cover" alt={sp.name}/>
                            ) : (
                                <div className="w-full h-full flex items-center justify-center bg-slate-200 text-slate-400">
                                    <User className="h-8 w-8"/>
                                </div>
                            )}
                         </div>
                         <div>
                            <h4 className="font-bold text-[#111418] text-lg">{sp.name}</h4>
                            <p className="text-sm text-[#137fec] font-medium">{sp.role}</p>
                         </div>
                      </div>
                   ))}
                </div>
             </section>
           )}
        </div>

        {/* RIGHT COLUMN: Sticky Booking Card */}
        <div className="lg:col-span-1">
           <div className="sticky top-24 space-y-6">
              <Card className="p-6 border-none shadow-xl bg-white rounded-2xl overflow-hidden relative">
                 <div className="absolute top-0 left-0 w-full h-1.5 bg-[#137fec]" />
                 
                 <div className="mb-6 pt-2">
                    <p className="text-sm text-slate-500 font-medium mb-1">Registration Fee</p>
                    <div className="flex items-baseline gap-2">
                       <h3 className="text-4xl font-black text-[#111418]">
                         {event.price > 0 ? `₦${event.price.toLocaleString()}` : 'Free'}
                       </h3>
                       {event.price > 0 && <span className="text-[10px] font-bold text-green-700 bg-green-100 px-2 py-0.5 rounded-full uppercase tracking-wide">Early Bird</span>}
                    </div>
                 </div>

                 <div className="space-y-4 mb-8 bg-slate-50 p-4 rounded-xl">
                    <div className="flex justify-between text-sm text-slate-600 border-b border-slate-200/60 pb-3">
                       <span>Date</span>
                       <span className="font-bold text-[#111418]">{date.toLocaleDateString()}</span>
                    </div>
                    <div className="flex justify-between text-sm text-slate-600 border-b border-slate-200/60 pb-3">
                       <span>Time</span>
                       <span className="font-bold text-[#111418]">{timeStr}</span>
                    </div>
                    <div className="flex justify-between text-sm text-slate-600">
                       <span>Venue</span>
                       <span className="font-bold text-[#111418] text-right max-w-[50%] leading-tight">{event.location}</span>
                    </div>
                 </div>

                 <Link href={`/events/${id}/register`} className="block">
                   <Button className="w-full h-14 text-lg font-bold bg-[#137fec] hover:bg-blue-600 shadow-lg shadow-blue-200/50 rounded-xl mb-4 transition-all hover:scale-[1.02]">
                     {event.price > 0 ? 'Buy Ticket Now' : 'Register for Free'}
                   </Button>
                 </Link>
                 
                 <p className="text-xs text-center text-slate-400">
                    Limited seats available. Registration closes 24hrs before event.
                 </p>
              </Card>

              <div className="text-center">
                 <Button variant="ghost" className="text-slate-500 hover:text-[#137fec] gap-2">
                    <Share2 className="h-4 w-4" /> Share Event
                 </Button>
              </div>
           </div>
        </div>

      </div>
    </div>
  )
}