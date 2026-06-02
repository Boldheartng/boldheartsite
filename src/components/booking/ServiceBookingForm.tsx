'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/utils/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from '@/components/ui/label'
import { Loader2, CheckCircle2 } from 'lucide-react'
import { toast } from 'sonner'

export default function ServiceBookingForm() {
  const supabase = createClient()
  const [services, setServices] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  
  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    phone: '',
    service_id: '',
    message: '',
    fax_number: '' // <--- THE HONEYPOT STATE
  })

  // 1. Fetch Services
  useEffect(() => {
    async function loadServices() {
      const { data } = await supabase.from('services').select('id, title').order('title')
      if (data) setServices(data)
    }
    loadServices()
  }, [])

  // 2. Handle Submit
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault() 

    // --- BOT PROTECTION (HONEYPOT) ---
    // If the hidden 'fax_number' field has ANY text, it's a bot.
    if (formData.fax_number) {
      console.warn("Bot detected.")
      // Fake success to fool the bot
      setSuccess(true) 
      toast.success('Booking request received!') 
      return 
    }
    // ---------------------------------

    // --- STRICT LOGIC VALIDATION ---
    if (!formData.full_name || !formData.email || !formData.phone || !formData.service_id || !formData.message) {
      toast.error('All fields are required. Please fill them in.')
      return
    }

    setLoading(true)

    const selectedService = services.find(s => s.id === formData.service_id)

    const { error } = await supabase.from('service_bookings').insert([{
      full_name: formData.full_name,
      email: formData.email,
      phone: formData.phone,
      service_id: formData.service_id,
      service_name: selectedService?.title || 'General Inquiry',
      message: formData.message
    }])

    setLoading(false)

    if (error) {
      toast.error('Something went wrong. Please try again.')
    } else {
      setSuccess(true)
      toast.success('Booking request received!')
    }
  }

  if (success) {
    return (
      <div className="text-center p-8 bg-green-50 rounded-xl border border-green-100 animate-in fade-in zoom-in duration-300">
        <CheckCircle2 className="h-12 w-12 text-green-600 mx-auto mb-4" />
        <h3 className="text-xl font-bold text-green-800">Request Received!</h3>
        <p className="text-green-700 mt-2">
          Thank you, {formData.full_name}. We have received your booking request for <strong>{services.find(s => s.id === formData.service_id)?.title}</strong>. 
          <br/>Our team will contact you shortly to confirm details.
        </p>
        <Button onClick={() => setSuccess(false)} variant="outline" className="mt-6 border-green-200 text-green-700 hover:bg-green-100">
          Book Another Service
        </Button>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-slate-100 relative">
      
      {/* --- HONEYPOT FIELD (Hidden from humans) --- */}
      <div className="absolute opacity-0 -z-10 w-0 h-0 overflow-hidden pointer-events-none">
        <label htmlFor="fax_number">Fax Number</label>
        <input 
          type="text" 
          id="fax_number" 
          name="fax_number" 
          tabIndex={-1} 
          autoComplete="off"
          value={formData.fax_number}
          onChange={e => setFormData({...formData, fax_number: e.target.value})}
        />
      </div>
      {/* ------------------------------------------- */}

      <h3 className="text-2xl font-bold text-[#111418] mb-2">Book a Service</h3>
      <p className="text-slate-500 text-sm mb-6">Tell us what you need, and we'll arrange the perfect care plan.</p>

      <div className="grid md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Full Name <span className="text-red-500">*</span></Label>
          <Input required placeholder="John Doe" value={formData.full_name} onChange={e => setFormData({...formData, full_name: e.target.value})} />
        </div>
        <div className="space-y-2">
          <Label>Email <span className="text-red-500">*</span></Label>
          <Input required type="email" placeholder="john@example.com" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Phone Number <span className="text-red-500">*</span></Label>
          <Input required placeholder="+234..." value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} />
        </div>
        <div className="space-y-2">
          <Label>Select Service <span className="text-red-500">*</span></Label>
          <Select required onValueChange={val => setFormData({...formData, service_id: val})}>
            <SelectTrigger>
              <SelectValue placeholder="Choose a service..." />
            </SelectTrigger>
            <SelectContent>
              {services.length > 0 ? (
                services.map(service => (
                  <SelectItem key={service.id} value={service.id}>{service.title}</SelectItem>
                ))
              ) : (
                <SelectItem value="loading" disabled>Loading services...</SelectItem>
              )}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-2">
        <Label>Additional Details <span className="text-red-500">*</span></Label>
        <Textarea 
          required
          placeholder="Any specific requirements or medical conditions we should know about?" 
          className="h-32"
          value={formData.message}
          onChange={e => setFormData({...formData, message: e.target.value})}
        />
      </div>

      <Button type="submit" disabled={loading} className="w-full bg-[#137fec] font-bold h-12 text-lg hover:bg-blue-600 shadow-md shadow-blue-100">
        {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : 'Submit Booking Request'}
      </Button>
    </form>
  )
}