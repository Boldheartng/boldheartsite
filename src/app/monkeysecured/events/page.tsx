'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/utils/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Card } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from '@/components/ui/badge'
import { Loader2, Plus, Pencil, Trash2, User, Clock, Check, Calendar, MapPin, X, Eye, EyeOff } from 'lucide-react'
import { toast } from 'sonner'

// Simple Toggle Component
const Toggle = ({ checked, onCheckedChange, label }: { checked: boolean; onCheckedChange: (c: boolean) => void, label?: string }) => (
  <div className="flex items-center gap-3">
      {label && <Label className="font-bold text-sm text-slate-700">{label}</Label>}
      <button 
        type="button"
        onClick={() => onCheckedChange(!checked)}
        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-[#137fec] focus:ring-offset-2 ${checked ? 'bg-[#137fec]' : 'bg-slate-200'}`}
      >
        <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${checked ? 'translate-x-6' : 'translate-x-1'}`} />
      </button>
  </div>
)

export default function AdminEvents() {
  const supabase = createClient()
  const [events, setEvents] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [isOpen, setIsOpen] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  
  const [speakers, setSpeakers] = useState([{ name: '', role: '', image: '' }])
  const [agenda, setAgenda] = useState([{ time: '', title: '', desc: '' }])

  const [formData, setFormData] = useState({
    id: '', title: '', slug: '', summary: '', description: '', 
    location: '', event_date: '', image_url: '', capacity: '100',
    is_featured: false, is_active: true, price: '0', badge_text: 'Workshop',
    activity_type: 'Event',
    delivery_method: 'In-person',
    duration: '1 Day'
  })

  const fetchEvents = async () => {
    setLoading(true)
    const { data } = await supabase.from('events').select('*').order('event_date', { ascending: true })
    if (data) setEvents(data)
    setLoading(false)
  }

  useEffect(() => { fetchEvents() }, [])

  const addSpeaker = () => setSpeakers([...speakers, { name: '', role: '', image: '' }])
  const removeSpeaker = (idx: number) => setSpeakers(speakers.filter((_, i) => i !== idx))
  const addAgenda = () => setAgenda([...agenda, { time: '', title: '', desc: '' }])
  const removeAgenda = (idx: number) => setAgenda(agenda.filter((_, i) => i !== idx))

  const handleCreate = () => {
    setFormData({ 
      id: '', title: '', slug: '', summary: '', description: '', 
      location: '', event_date: '', image_url: '', capacity: '100',
      is_featured: false, is_active: true, price: '0', badge_text: 'Workshop',
      activity_type: 'Event',
      delivery_method: 'In-person',
      duration: '1 Day'
    })
    setSpeakers([{ name: '', role: '', image: '' }])
    setAgenda([{ time: '', title: '', desc: '' }])
    setIsEditing(false); setIsOpen(true)
  }

  const handleEdit = (item: any) => {
    setFormData({
      ...item,
      event_date: item.event_date ? new Date(item.event_date).toISOString().slice(0, 16) : '',
      price: item.price !== null ? item.price.toString() : '0',
      duration: item.duration || '1 Day',
      is_active: item.is_active === false ? false : true // Handle older rows that might be null
    })
    setSpeakers(item.speakers || [])
    setAgenda(item.agenda || [])
    setIsEditing(true); setIsOpen(true)
  }

  const handleSave = async () => {
    try {
      setSaving(true)
      const payload = {
        ...formData,
        price: parseFloat(formData.price),
        speakers,
        agenda
      }
      const { error } = isEditing 
        ? await supabase.from('events').update(payload).eq('id', formData.id)
        : await supabase.from('events').insert([payload])

      if (error) throw error
      toast.success(isEditing ? 'Updated!' : 'Created!')
      setIsOpen(false); fetchEvents()
    } catch (e: any) { toast.error(e.message) } finally { setSaving(false) }
  }

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.length) return
    const file = e.target.files[0]
    const fileName = `evt-${Math.random()}.${file.name.split('.').pop()}`
    const { error } = await supabase.storage.from('images').upload(fileName, file)
    if (!error) {
       const { data } = supabase.storage.from('images').getPublicUrl(fileName)
       setFormData(p => ({ ...p, image_url: data.publicUrl }))
    }
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-20 p-6">
      <div className="flex justify-between items-center">
         <h1 className="text-3xl font-black text-[#111418]">Universal Manager</h1>
         <Button onClick={handleCreate} className="bg-[#137fec]"><Plus className="h-4 w-4 mr-2"/> Add Activity</Button>
      </div>

      {loading ? (
        <div className="flex justify-center p-20"><Loader2 className="animate-spin h-8 w-8 text-[#137fec]"/></div>
      ) : (
        <div className="grid md:grid-cols-3 gap-6">
          {events.map(e => (
            <Card key={e.id} className={`group relative overflow-hidden flex flex-col h-full border shadow-sm ${e.is_active === false ? 'opacity-60 border-dashed border-slate-300' : 'border-slate-200'}`}>
               {e.is_active === false && (
                   <div className="absolute top-2 left-2 z-10 bg-slate-800 text-white text-[10px] uppercase font-bold px-2 py-1 rounded flex items-center gap-1">
                       <EyeOff className="h-3 w-3" /> Hidden
                   </div>
               )}
               {e.image_url && <div className="h-32 bg-slate-100"><img src={e.image_url} className="w-full h-full object-cover"/></div>}
               <div className="p-4 flex-1">
                 <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                        <Badge variant="secondary" className="text-[10px] font-bold uppercase">{e.activity_type}</Badge>
                        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{e.delivery_method}</span>
                    </div>
                    <span className="text-xs font-black text-[#137fec]">
                        {e.price > 0 ? `₦${e.price.toLocaleString()}` : 'FREE'}
                    </span>
                 </div>
                 <h3 className="font-bold line-clamp-2 text-[#111418]">{e.title}</h3>
                 <div className="flex items-center gap-2 mt-2 text-xs text-slate-500 font-medium">
                    <Clock className="h-3 w-3" /> {e.duration}
                 </div>
                 <div className="flex gap-2 mt-4">
                   <Button size="sm" variant="outline" className="flex-1" onClick={() => handleEdit(e)}><Pencil className="h-3 w-3 mr-2"/> Edit</Button>
                   <Button size="sm" variant="outline" className="border-red-100 text-red-500 hover:bg-red-50" onClick={async () => {
                       if(confirm(`Delete "${e.title}"? Note: This will fail if users have already registered for this event. Hide it instead.`)) {
                           const { error } = await supabase.from('events').delete().eq('id', e.id); 
                           if(error) {
                               toast.error("Cannot delete event with registered users. Please edit the event and toggle 'Hidden'.");
                           } else {
                               fetchEvents();
                           }
                       }
                   }}><Trash2 className="h-3 w-3"/></Button>
                 </div>
               </div>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{isEditing ? 'Edit' : 'New'} Activity</DialogTitle></DialogHeader>
          
          {/* VISIBILITY TOGGLES */}
          <div className="flex gap-8 p-4 bg-slate-50 border border-slate-200 rounded-xl mb-4">
              <Toggle label="Visible on Website?" checked={formData.is_active} onCheckedChange={(c) => setFormData({...formData, is_active: c})} />
              <Toggle label="Featured (Top of Page)" checked={formData.is_featured} onCheckedChange={(c) => setFormData({...formData, is_featured: c})} />
          </div>

          <div className="grid grid-cols-2 gap-4 py-4">
             <div className="space-y-2">
                <Label>Activity Type</Label>
                <Select value={formData.activity_type} onValueChange={(v) => setFormData({...formData, activity_type: v})}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                        <SelectItem value="Event">Event</SelectItem>
                        <SelectItem value="Training">Training</SelectItem>
                        <SelectItem value="Certification">Certification</SelectItem>
                    </SelectContent>
                </Select>
             </div>
             <div className="space-y-2">
                <Label>Delivery Method</Label>
                <Select value={formData.delivery_method} onValueChange={(v) => setFormData({...formData, delivery_method: v})}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                        <SelectItem value="In-person">In-person</SelectItem>
                        <SelectItem value="Online">Online</SelectItem>
                        <SelectItem value="On-site">On-site (Corporate)</SelectItem>
                    </SelectContent>
                </Select>
             </div>

             <div className="col-span-2 space-y-2"><Label>Title</Label><Input value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} /></div>
             <div className="space-y-2"><Label>Date & Time</Label><Input type="datetime-local" value={formData.event_date} onChange={e => setFormData({...formData, event_date: e.target.value})} /></div>
             <div className="space-y-2"><Label>Duration (e.g. 6 Weeks)</Label><Input value={formData.duration} onChange={e => setFormData({...formData, duration: e.target.value})} /></div>
             <div className="space-y-2"><Label>Location</Label><Input value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} /></div>
             <div className="space-y-2"><Label>Price (0 for Free)</Label><Input type="number" value={formData.price} onChange={e => setFormData({...formData, price: e.target.value})} /></div>
             <div className="space-y-2"><Label>Badge Text (Card Tag)</Label><Input value={formData.badge_text} onChange={e => setFormData({...formData, badge_text: e.target.value})} /></div>
             <div className="col-span-2 space-y-2"><Label>Banner Image</Label><Input type="file" onChange={handleImageUpload} /></div>
             <div className="col-span-2 space-y-2"><Label>Summary</Label><Textarea value={formData.summary} onChange={e => setFormData({...formData, summary: e.target.value})} /></div>

             <div className="col-span-2 border-t pt-4 mt-4">
                <div className="flex justify-between items-center mb-4"><Label className="font-bold">Speakers</Label><Button type="button" variant="outline" size="sm" onClick={addSpeaker}><Plus className="h-3 w-3"/></Button></div>
                {speakers.map((s, i) => (
                    <div key={i} className="flex gap-2 mb-2 items-end bg-slate-50 p-3 rounded-lg">
                        <Input placeholder="Name" value={s.name} onChange={e => { const n = [...speakers]; n[i].name = e.target.value; setSpeakers(n); }} />
                        <Input placeholder="Role" value={s.role} onChange={e => { const n = [...speakers]; n[i].role = e.target.value; setSpeakers(n); }} />
                        <Button variant="ghost" size="sm" onClick={() => removeSpeaker(i)}><X className="h-4 w-4"/></Button>
                    </div>
                ))}
             </div>

             <div className="col-span-2 border-t pt-4 mt-4">
                <div className="flex justify-between items-center mb-4"><Label className="font-bold">Agenda</Label><Button type="button" variant="outline" size="sm" onClick={addAgenda}><Plus className="h-3 w-3"/></Button></div>
                {agenda.map((a, i) => (
                    <div key={i} className="flex gap-2 mb-2 items-start bg-slate-50 p-3 rounded-lg">
                        <Input placeholder="9:00 AM" className="w-32" value={a.time} onChange={e => { const n = [...agenda]; n[i].time = e.target.value; setAgenda(n); }} />
                        <Input placeholder="Topic" value={a.title} onChange={e => { const n = [...agenda]; n[i].title = e.target.value; setAgenda(n); }} />
                        <Button variant="ghost" size="sm" onClick={() => removeAgenda(i)}><X className="h-4 w-4"/></Button>
                    </div>
                ))}
             </div>
          </div>
          <DialogFooter><Button onClick={handleSave} disabled={saving} className="bg-[#137fec] w-full">{saving ? 'Saving...' : 'Save Activity'}</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}