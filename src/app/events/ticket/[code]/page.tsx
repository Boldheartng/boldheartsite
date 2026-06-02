'use client'

import { useState, useEffect, use } from 'react'
import { createClient } from '@/utils/supabase/client'
import { Button } from '@/components/ui/button'
import { CheckCircle2, Download, MapPin, Clock, Calendar, Monitor, Users, Building, Loader2, AlertTriangle } from 'lucide-react'
import QRCode from 'react-qr-code' 
import Link from 'next/link'

export default function TicketPage({ params }: { params: Promise<{ code: string }> }) {
  // 1. Unwrap params for Next.js 15+
  const { code } = use(params)
  
  const supabase = createClient()
  const [reg, setReg] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState('')

  useEffect(() => {
    const fetchTicket = async () => {
       console.log("Attempting to fetch ticket:", code)

       // FETCH: Query 'event_registrations' and join with 'events'
       const { data, error } = await supabase
         .from('event_registrations') 
         .select(`
            *,
            events (
                title,
                event_date,
                location,
                duration,
                activity_type,
                delivery_method
            )
         `) 
         .eq('ticket_code', code)
         .single()
       
       if (error) {
         // This fixes the "{}" error by converting the object to a string
         console.error('Supabase Error Details:', JSON.stringify(error, null, 2))
         setErrorMsg(error.message || 'Ticket not found')
       } else if (!data) {
         console.error('No data returned')
         setErrorMsg('Ticket not found')
       } else {
         console.log("Ticket loaded:", data)
         setReg(data)
       }
       setLoading(false)
    }
    
    if (code) fetchTicket()
  }, [code])

  // --- LOADING STATE ---
  if (loading) return (
    <div className="min-h-screen flex flex-col items-center justify-center text-slate-400 bg-slate-50">
        <Loader2 className="h-10 w-10 animate-spin mb-4 text-[#137fec]" />
        <p className="font-medium animate-pulse">Retrieving your ticket...</p>
    </div>
  )

  // --- ERROR STATE ---
  if (errorMsg || !reg || !reg.events) return (
    <div className="min-h-screen flex flex-col items-center justify-center p-8 text-center bg-slate-50">
        <div className="h-20 w-20 bg-red-100 rounded-full flex items-center justify-center mb-6">
            <AlertTriangle className="h-10 w-10 text-red-500" />
        </div>
        <h1 className="text-2xl font-black text-slate-800 mb-2">Unable to Load Ticket</h1>
        <p className="text-slate-500 mb-8 max-w-md">
            We couldn't locate a ticket with code <strong>{code}</strong>. 
            <br/><br/>
            <span className="text-xs bg-slate-200 p-1 rounded font-mono">Error: {errorMsg}</span>
        </p>
        <Link href="/events">
            <Button variant="outline">Browse Events</Button>
        </Link>
    </div>
  )

  const event = reg.events
  const date = new Date(event.event_date)

  // Helper for delivery icons
  const getDeliveryIcon = (method: string) => {
    if (method === 'Online') return <Monitor className="h-3 w-3" />
    if (method === 'On-site') return <Building className="h-3 w-3" />
    return <Users className="h-3 w-3" />
  }

  // PRINT FUNCTION
  const handlePrint = () => {
    window.print()
  }

  return (
    <div className="min-h-screen bg-[#F8F9FA] flex flex-col items-center justify-center p-4 font-sans print:bg-white print:p-0">
      
      {/* SUCCESS HEADER (Hidden when printing) */}
      <div className="text-center mb-10 print:hidden animate-in fade-in slide-in-from-bottom-4 duration-700">
         <div className="h-24 w-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm">
            <CheckCircle2 className="h-12 w-12 text-green-600" />
         </div>
         <h1 className="text-3xl font-black text-[#111418] mb-2">Registration Confirmed!</h1>
         <p className="text-slate-500 text-lg">You are all set, {reg.full_name.split(' ')[0]}.</p>
      </div>

      {/* TICKET CARD (This is what prints) */}
      <div id="ticket-card" className="max-w-4xl w-full bg-white rounded-3xl shadow-[0_20px_50px_rgba(0,0,0,0.1)] overflow-hidden flex flex-col md:flex-row print:shadow-none print:border print:border-slate-300 print:rounded-none">
         
         {/* LEFT: Event Info */}
         <div className="flex-1 p-8 md:p-12 border-b md:border-b-0 md:border-r border-dashed border-slate-200 relative">
            
            {/* Cutout Circles for "Ticket" look */}
            <div className="absolute -right-3 top-1/2 -mt-3 w-6 h-6 rounded-full bg-[#F8F9FA] print:hidden"></div>
            <div className="absolute -left-3 top-1/2 -mt-3 w-6 h-6 rounded-full bg-[#F8F9FA] md:hidden print:hidden"></div>

            {/* Ticket Header Row */}
            <div className="flex items-center justify-between mb-4">
                <div className="inline-block px-2 py-1 bg-blue-50 text-[#137fec] text-[10px] font-black uppercase tracking-widest rounded print:bg-slate-100 print:text-black">
                    {event.activity_type || 'Event'} Pass
                </div>
                <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                    {getDeliveryIcon(event.delivery_method)} {event.delivery_method}
                </div>
            </div>

            <h2 className="text-2xl md:text-3xl font-black text-[#111418] mb-8 leading-tight">{event.title}</h2>
            
            <div className="grid grid-cols-2 gap-y-8 gap-x-4 mb-8">
               <div>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">Attendee</p>
                  <p className="font-bold text-[#111418] text-lg truncate pr-4">{reg.full_name}</p>
               </div>
               <div>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">Duration</p>
                  <p className="font-bold text-[#111418] text-lg flex items-center gap-1.5">
                    <Clock className="h-4 w-4 text-[#137fec]" /> {event.duration || 'TBA'}
                  </p>
               </div>
               <div>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">Date</p>
                  <p className="font-bold text-[#111418] text-lg">{date.toLocaleDateString()}</p>
               </div>
               <div>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">Ticket Code</p>
                  <p className="font-mono font-black text-[#137fec] text-xl tracking-widest">{reg.ticket_code}</p>
               </div>
            </div>

            <div className="bg-slate-50 p-4 rounded-xl flex items-start gap-3 border border-slate-100 print:bg-white print:border-0 print:p-0">
               <MapPin className="h-5 w-5 text-[#137fec] mt-0.5 shrink-0" />
               <div>
                  <p className="font-bold text-[#111418] text-sm">Location / Access</p>
                  <p className="text-sm text-slate-500 leading-snug">{event.location}</p>
               </div>
            </div>
         </div>

         {/* RIGHT: QR Code */}
         <div className="w-full md:w-80 bg-slate-50 p-8 md:p-12 flex flex-col items-center justify-center text-center relative border-l border-white/50 print:bg-white print:border-l-2 print:border-dashed print:border-slate-300">
            <div className="bg-white p-4 rounded-2xl shadow-sm mb-6 border border-slate-200 print:shadow-none print:border-0">
               <div className="w-32 h-32">
                   {reg.ticket_code && (
                       <QRCode 
                        value={reg.ticket_code} 
                        size={128} 
                        style={{ height: "auto", maxWidth: "100%", width: "100%" }}
                        viewBox={`0 0 128 128`}
                       />
                   )}
               </div>
            </div>
            
            <p className="text-sm font-bold text-[#111418] mb-1">Scan at Check-in</p>
            <p className="text-xs text-slate-400">Present this code at the desk.</p>
         </div>

      </div>

      {/* ACTIONS (Hidden when printing) */}
      <div className="mt-10 flex gap-4 print:hidden">
         <Button onClick={handlePrint} className="bg-[#137fec] hover:bg-blue-600 font-bold h-12 px-8 shadow-lg shadow-blue-200 rounded-xl transition-all hover:scale-105">
            <Download className="mr-2 h-4 w-4" /> Download / Print Ticket
         </Button>
         <Link href="/events">
            <Button variant="outline" className="h-12 px-8 bg-white hover:bg-slate-50 border-slate-200 text-slate-600 font-bold rounded-xl">
               Back to Activities
            </Button>
         </Link>
      </div>

      {/* Print Styles */}
      <style jsx global>{`
        @media print {
          @page { size: auto; margin: 0mm; }
          body { visibility: hidden; background: white; }
          #ticket-card { visibility: visible; position: absolute; left: 0; top: 0; width: 100%; margin: 20px; box-shadow: none !important; }
        }
      `}</style>
    </div>
  )
}