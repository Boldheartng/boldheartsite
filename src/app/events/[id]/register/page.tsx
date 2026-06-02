'use client'

import { useState, useEffect, use } from 'react'
import { createClient } from '@/utils/supabase/client'
import { useRouter } from 'next/navigation'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { Lock, Loader2, ArrowLeft, Calendar, MapPin, AlertCircle, AlertTriangle } from 'lucide-react'
import { toast } from 'sonner'
import Link from 'next/link'
// 1. Import the Server Action
import { sendTicketEmail } from '@/app/actions/emails'

export default function RegisterPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  
  const supabase = createClient()
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [event, setEvent] = useState<any>(null)
  
  const [submitError, setSubmitError] = useState<string | null>(null)
  
  const [form, setForm] = useState({ fullName: '', email: '', phone: '', jobTitle: '', agreed: false })

  useEffect(() => {
    const getEvent = async () => {
        const { data } = await supabase.from('events').select('*').eq('id', id).single()
        if (data) setEvent(data)
    }
    if (id) getEvent()
  }, [id])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitError(null)

    if (!form.agreed) {
        setSubmitError("Please accept the Terms of Service to continue.")
        return
    }
    
    setLoading(true)
    
    // Generate Ticket Code
    const ticketCode = `BH-${Math.random().toString(36).substring(2, 6).toUpperCase()}`
    
    const payload = {
      event_id: id,
      full_name: form.fullName,
      email: form.email,
      phone: form.phone,
      job_title: form.jobTitle,
      ticket_code: ticketCode
    };

    const { error } = await supabase.from('event_registrations').insert(payload)

    if (error) {
      if (error.code === '23505' || error.message.includes('unique_event_email') || error.message.includes('duplicate key')) { 
         const msg = "This email is already registered for this event. Please use a different email or check your existing ticket."
         setSubmitError(msg)
         toast.error("Registration failed: Duplicate Email")
      } else {
         setSubmitError(`System Error: ${error.message}`)
         toast.error("Registration failed")
      }
      setLoading(false)
    } else {
      // 2. SUCCESS: Trigger Email Sending
      // We don't await this so the UI feels faster, but we log errors if it fails
      sendTicketEmail({
        email: form.email,
        full_name: form.fullName,
        event_title: event?.title || 'BoldHeart Event',
        event_date: event?.event_date,
        ticket_code: ticketCode
      });

      toast.success("Registration Successful! Check your email.")
      router.push(`/events/ticket/${ticketCode}`)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row font-sans">
       {/* LEFT: Form */}
       <div className="flex-1 flex flex-col justify-center p-8 md:p-16 lg:p-24 bg-white order-2 md:order-1">
          <Link href={`/events/${id}`} className="inline-flex items-center text-slate-400 hover:text-[#137fec] mb-8 font-bold text-sm transition-colors w-fit">
             <ArrowLeft className="h-4 w-4 mr-2" /> Back to Event
          </Link>
          
          <div className="max-w-md w-full mx-auto">
             <h1 className="text-3xl font-black text-[#111418] mb-2">Secure Your Spot</h1>
             <p className="text-slate-500 mb-8">Enter your details below to receive your ticket immediately.</p>
             
             {!event && (
                 <div className="bg-red-50 border border-red-100 text-red-600 p-4 rounded-xl mb-6 text-sm flex gap-2 items-center">
                    <AlertCircle className="h-4 w-4" />
                    Warning: Event details could not be loaded.
                 </div>
             )}

             <div className="bg-blue-50 border border-blue-100 p-4 rounded-xl flex items-start gap-3 mb-8">
                <div className="bg-[#137fec] text-white p-1 rounded-full"><Lock className="h-3 w-3" /></div>
                <div>
                   <h4 className="font-bold text-[#137fec] text-sm">Instant Access</h4>
                   <p className="text-xs text-blue-800/80 mt-1">No password required. Your digital ticket is generated instantly and emailed to you.</p>
                </div>
             </div>

             <form onSubmit={handleSubmit} className="space-y-5">
                <div className="space-y-2">
                    <Label className="text-slate-700 font-bold">Full Name</Label>
                    <Input required placeholder="Dr. Sarah Mitchell" className="h-12 bg-slate-50 border-slate-200" value={form.fullName} onChange={e => setForm({...form, fullName: e.target.value})} />
                </div>
                <div className="space-y-2">
                    <Label className="text-slate-700 font-bold">Work Email</Label>
                    <Input required type="email" placeholder="sarah@hospital.org" className="h-12 bg-slate-50 border-slate-200" value={form.email} onChange={e => setForm({...form, email: e.target.value})} />
                </div>
                <div className="space-y-2">
                    <Label className="text-slate-700 font-bold">Mobile Phone</Label>
                    <Input required placeholder="(555) 123-4567" className="h-12 bg-slate-50 border-slate-200" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} />
                </div>
                <div className="space-y-2">
                    <Label className="text-slate-700 font-bold">Job Title <span className="text-slate-400 font-normal">(Optional)</span></Label>
                    <Input placeholder="Senior Nurse" className="h-12 bg-slate-50 border-slate-200" value={form.jobTitle} onChange={e => setForm({...form, jobTitle: e.target.value})} />
                </div>
                
                <div className="flex items-center space-x-2 pt-2">
                   <Checkbox id="terms" checked={form.agreed} onCheckedChange={(c) => setForm({...form, agreed: c === true})} />
                   <Label htmlFor="terms" className="text-sm font-normal text-slate-500 cursor-pointer">I agree to the <span className="text-[#137fec] font-bold">Terms of Service</span> and Privacy Policy.</Label>
                </div>

                {/* VISIBLE ERROR MESSAGE */}
                {submitError && (
                    <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm flex gap-3 items-start animate-in fade-in slide-in-from-top-1">
                        <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5" />
                        <div>
                            <span className="font-bold block mb-1">Registration Error</span>
                            {submitError}
                            {submitError.includes('already registered') && (
                                <Link href="/events/find-ticket" className="block mt-2 font-bold underline hover:text-red-900">
                                    Click here to find your existing ticket
                                </Link>
                            )}
                        </div>
                    </div>
                )}

                <Button type="submit" className="w-full h-14 bg-[#137fec] hover:bg-blue-600 text-lg font-bold shadow-lg shadow-blue-200/50 rounded-xl transition-all" disabled={loading}>
                   {loading ? <Loader2 className="animate-spin" /> : 'Complete Registration'}
                </Button>
                
                <div className="flex justify-center items-center gap-2 text-xs text-slate-400 mt-4">
                   <Lock className="h-3 w-3" /> SSL Encrypted Transaction
                </div>
             </form>
          </div>
       </div>

       {/* RIGHT: Visual Side */}
       <div className="hidden md:block w-[40%] bg-slate-900 relative overflow-hidden order-1 md:order-2">
          {event?.image_url && (
             <div className="absolute inset-0 bg-cover bg-center opacity-40 mix-blend-overlay" style={{backgroundImage: `url('${event.image_url}')`}}></div>
          )}
          {/* Using Tailwind v4 syntax bg-linear-to-t */}
          <div className="absolute inset-0 bg-linear-to-t from-[#137fec]/90 to-slate-900/60"></div>
          
          <div className="relative z-10 h-full flex flex-col justify-between p-12 text-white">
             <div>
                <div className="inline-block px-3 py-1 mb-4 text-xs font-bold tracking-wider text-white uppercase bg-white/20 rounded-full border border-white/30 backdrop-blur-md">
                   Selected Event
                </div>
                <h2 className="text-3xl font-black mb-4 leading-tight">{event?.title || 'Loading Event...'}</h2>
                {event && (
                   <div className="space-y-2 text-blue-100 font-medium">
                      <div className="flex items-center gap-2"><Calendar className="h-4 w-4" /> {new Date(event.event_date).toLocaleDateString()}</div>
                      <div className="flex items-center gap-2"><MapPin className="h-4 w-4" /> {event.location}</div>
                   </div>
                )}
             </div>

             <div className="bg-white/10 backdrop-blur-md p-8 rounded-3xl border border-white/20 mt-12">
                <p className="text-blue-100 italic mb-4">"The certification from BoldHeart gave me the confidence to handle complex cases. Highly recommended!"</p>
                <div className="flex items-center gap-3">
                   <div className="h-10 w-10 bg-white rounded-full flex items-center justify-center text-[#137fec] font-bold text-xs">NN</div>
                   <div className="text-sm"><p className="font-bold">Nurse Ngozi</p><p className="text-blue-200 text-xs">Previous Attendee</p></div>
                </div>
             </div>
          </div>
       </div>
    </div>
  )
}