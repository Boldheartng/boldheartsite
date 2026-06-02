'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/utils/supabase/client'
import Link from 'next/link'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter } from '@/components/ui/card'
import { 
  Calendar as CalendarIcon, MapPin, Search, 
  Clock, Monitor, Users, Building, Filter
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'

export default function EventsPage() {
  const supabase = createClient()
  const [events, setEvents] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  // Universal Filter States
  const [keyword, setKeyword] = useState('')
  const [location, setLocation] = useState('')
  const [dateFilter, setDateFilter] = useState('')
  const [activityType, setActivityType] = useState('All')
  const [deliveryMethod, setDeliveryMethod] = useState('All')

  useEffect(() => {
    const fetchEvents = async () => {
      const { data } = await supabase.from('events').select('*').order('event_date', { ascending: true })
      if (data) setEvents(data)
      setLoading(false)
    }
    fetchEvents()
  }, [])

  const getDeliveryIcon = (method: string) => {
    if (method === 'Online') return <Monitor className="h-3.5 w-3.5" />
    if (method === 'On-site') return <Building className="h-3.5 w-3.5" />
    return <Users className="h-3.5 w-3.5" />
  }

  const filteredEvents = events.filter(e => {
    const matchesKeyword = e.title.toLowerCase().includes(keyword.toLowerCase()) || e.summary.toLowerCase().includes(keyword.toLowerCase())
    const matchesLocation = location === '' || e.location.toLowerCase().includes(location.toLowerCase())
    const matchesDate = dateFilter === '' || e.event_date.startsWith(dateFilter)
    const matchesType = activityType === 'All' || e.activity_type === activityType
    const matchesMethod = deliveryMethod === 'All' || e.delivery_method === deliveryMethod
    return matchesKeyword && matchesLocation && matchesDate && matchesType && matchesMethod
  })

  return (
    <div className="min-h-screen bg-[#F8F9FA] pb-20 font-sans">
      <div className="bg-white pt-20 pb-24 text-center px-4 border-b border-slate-100">
        <div className="inline-block px-3 py-1 mb-4 text-xs font-bold tracking-wider text-[#137fec] bg-blue-50 rounded-full uppercase">
           Universal Activity Directory
        </div>
        <h1 className="text-3xl md:text-5xl font-black text-[#111418] mb-4 tracking-tight">
           Training, Certifications & <span className="text-[#137fec]">Events</span>
        </h1>
        <p className="text-slate-500 max-w-2xl mx-auto mb-10 text-lg">
           One destination for all your professional development needs. Filter by activity type or delivery method to find your perfect fit.
        </p>

        <div className="max-w-6xl mx-auto">
          <div className="bg-white p-2 rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.06)] border border-slate-100 flex flex-col lg:flex-row gap-2">
            <div className="relative flex-2 border-b lg:border-b-0 lg:border-r border-slate-100">
               <Search className="absolute left-4 top-3.5 h-5 w-5 text-slate-400" />
               <Input className="pl-11 h-12 border-none shadow-none focus-visible:ring-0 bg-transparent text-base" placeholder="Search keyword..." value={keyword} onChange={e => setKeyword(e.target.value)} />
            </div>
            <div className="relative flex-1 border-b lg:border-b-0 lg:border-r border-slate-100 px-2 flex items-center">
                <Filter className="h-4 w-4 text-slate-400 mr-2 shrink-0" />
                <select className="w-full h-12 bg-transparent text-sm font-bold text-slate-600 focus:outline-none cursor-pointer appearance-none" value={activityType} onChange={e => setActivityType(e.target.value)}>
                    <option value="All">All Types</option>
                    <option value="Event">Events</option>
                    <option value="Training">Trainings</option>
                    <option value="Certification">Certifications</option>
                </select>
            </div>
            <div className="relative flex-1 border-b lg:border-b-0 lg:border-r border-slate-100 px-2 flex items-center">
                <Monitor className="h-4 w-4 text-slate-400 mr-2 shrink-0" />
                <select className="w-full h-12 bg-transparent text-sm font-bold text-slate-600 focus:outline-none cursor-pointer appearance-none" value={deliveryMethod} onChange={e => setDeliveryMethod(e.target.value)}>
                    <option value="All">All Formats</option>
                    <option value="In-person">In-person</option>
                    <option value="Online">Online</option>
                    <option value="On-site">Corporate</option>
                </select>
            </div>
            <div className="relative flex-1 border-b lg:border-b-0 lg:border-r border-slate-100">
               <MapPin className="absolute left-4 top-3.5 h-5 w-5 text-slate-400" />
               <Input className="pl-11 h-12 border-none shadow-none focus-visible:ring-0 bg-transparent text-base" placeholder="Location" value={location} onChange={e => setLocation(e.target.value)} />
            </div>
            <Button className="h-12 px-8 bg-[#137fec] hover:bg-blue-700 rounded-xl font-bold">Find</Button>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 -mt-8">
        <div className="flex justify-between items-end mb-6">
            <h2 className="text-xl font-bold text-[#111418]">Upcoming Schedule</h2>
            <p className="text-sm text-slate-500">{filteredEvents.length} Activities Found</p>
        </div>

        {loading ? (
           <div className="text-center py-20 text-slate-400 font-bold animate-pulse">Synchronizing directory...</div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredEvents.map((event) => {
               const dateObj = new Date(event.event_date);
               return (
                 <Card key={event.id} className="group border-none shadow-sm hover:shadow-xl transition-all duration-300 bg-white overflow-hidden rounded-2xl flex flex-col h-full">
                    <div className="h-48 relative overflow-hidden bg-slate-100">
                       <img src={event.image_url} alt={event.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                       <div className="absolute top-4 left-4 bg-white rounded-lg p-2 text-center min-w-15 shadow-sm">
                          <span className="block text-xs font-bold text-slate-400 uppercase">{dateObj.toLocaleString('default', { month: 'short' }).toUpperCase()}</span>
                          <span className="block text-xl font-black text-[#137fec]">{dateObj.getDate()}</span>
                       </div>
                       <Badge className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm text-[#137fec] border-none font-bold text-[10px] tracking-wider uppercase shadow-sm">
                          {event.activity_type}
                       </Badge>
                    </div>
                    
                    <CardContent className="p-6 flex-1 flex flex-col">
                       <div className="flex flex-wrap items-center gap-3 mb-3">
                          <div className="flex items-center gap-1.5 text-[10px] font-bold text-[#137fec] bg-blue-50 px-2 py-1 rounded">
                             <Clock className="h-3 w-3" /> {dateObj.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                          </div>
                          <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-500 uppercase tracking-widest border-l border-slate-200 pl-3">
                             <CalendarIcon className="h-3 w-3" /> {event.duration}
                          </div>
                          <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                             {getDeliveryIcon(event.delivery_method)} {event.delivery_method}
                          </div>
                       </div>
                       <h3 className="text-xl font-bold text-[#111418] mb-3 leading-snug group-hover:text-[#137fec] transition-colors line-clamp-2">{event.title}</h3>
                       <div className="flex items-start gap-2 text-sm text-slate-500 mb-4"><MapPin className="h-4 w-4 shrink-0 mt-0.5 text-slate-400" /> {event.location}</div>
                       <p className="text-sm text-slate-500 line-clamp-2 mb-6 flex-1">{event.summary}</p>
                    </CardContent>

                    <CardFooter className="p-6 pt-0 border-t border-slate-50 flex items-center justify-between mt-auto">
                        <div className="font-black text-lg text-[#111418]">
                           {/* FREE LABEL LOGIC */}
                           {event.price > 0 ? `₦${event.price.toLocaleString()}` : 'FREE'}
                        </div>
                        <Link href={`/events/${event.id}`}><Button className="bg-[#137fec] font-bold px-6 h-10 rounded-lg">Register Now</Button></Link>
                    </CardFooter>
                 </Card>
               )
            })}
          </div>
        )}
      </div>
    </div>
  )
}