'use client'

import { useState } from 'react'
import { createClient } from '@/utils/supabase/client'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Search, Loader2, ArrowRight, Ticket, Calendar, AlertCircle } from 'lucide-react'
import Link from 'next/link'

export default function FindTicketPage() {
  const supabase = createClient()
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [tickets, setTickets] = useState<any[]>([])
  const [searched, setSearched] = useState(false)

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setSearched(false)

    // FIXED: Changed table name to 'event_registrations'
    const { data, error } = await supabase
      .from('event_registrations')
      .select('*, events(title, event_date, location)')
      .ilike('email', email.trim()) // Case insensitive search
      .order('created_at', { ascending: false })

    if (error) {
        console.error("Search error:", error)
    }

    setTickets(data || [])
    setSearched(true)
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 font-sans">
      <div className="max-w-lg w-full">
        
        <div className="text-center mb-8">
            <h1 className="text-3xl font-black text-[#111418] mb-2">Find Your Tickets</h1>
            <p className="text-slate-500">Enter the email address you used to register.</p>
        </div>

        <Card className="p-6 border-none shadow-xl bg-white rounded-2xl mb-8">
            <form onSubmit={handleSearch} className="flex flex-col gap-4">
                <div className="relative">
                    <Search className="absolute left-3 top-3.5 h-5 w-5 text-slate-400" />
                    <Input 
                        type="email" 
                        required 
                        placeholder="name@example.com" 
                        className="pl-10 h-12 bg-slate-50 border-slate-200"
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                    />
                </div>
                <Button type="submit" disabled={loading} className="h-12 bg-[#137fec] hover:bg-blue-600 font-bold text-lg rounded-xl shadow-lg shadow-blue-200">
                    {loading ? <Loader2 className="animate-spin" /> : 'Search Records'}
                </Button>
            </form>
        </Card>

        {searched && (
            <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4">
                <h3 className="font-bold text-slate-500 uppercase text-xs tracking-wider mb-2 px-1">
                    {tickets.length} Ticket(s) Found
                </h3>
                
                {tickets.length === 0 ? (
                    <div className="text-center p-8 bg-white rounded-xl border border-slate-100 text-slate-400 flex flex-col items-center">
                        <AlertCircle className="h-8 w-8 mb-2 text-slate-300" />
                        <p>No tickets found for this email.</p>
                        <p className="text-xs text-slate-300 mt-1">Check for typos or try a different email.</p>
                    </div>
                ) : (
                    tickets.map(ticket => (
                        <Link href={`/events/ticket/${ticket.ticket_code}`} key={ticket.id}>
                            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm hover:shadow-md hover:border-blue-200 transition-all flex items-center justify-between group cursor-pointer mb-3">
                                <div>
                                    <h4 className="font-bold text-[#111418] group-hover:text-[#137fec] transition-colors">{ticket.events?.title || "Unknown Event"}</h4>
                                    <div className="flex items-center gap-2 text-xs text-slate-500 mt-1">
                                        <Calendar className="h-3 w-3" />
                                        {ticket.events?.event_date ? new Date(ticket.events.event_date).toLocaleDateString() : 'Date TBA'}
                                        <span className="w-1 h-1 bg-slate-300 rounded-full"/>
                                        <Ticket className="h-3 w-3" />
                                        <span className="font-mono text-[#137fec] font-bold">{ticket.ticket_code}</span>
                                    </div>
                                </div>
                                <ArrowRight className="h-5 w-5 text-slate-300 group-hover:text-[#137fec] transition-colors" />
                            </div>
                        </Link>
                    ))
                )}
                
                <div className="text-center mt-6">
                    <Link href="/events" className="text-sm font-bold text-slate-400 hover:text-[#137fec]">
                        Back to Events List
                    </Link>
                </div>
            </div>
        )}
      </div>
    </div>
  )
}