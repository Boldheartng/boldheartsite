'use client'

import { useState, useEffect, useRef } from 'react'
import { createClient } from '@/utils/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import { 
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter 
} from "@/components/ui/dialog"
import { 
  Loader2, Plus, Pencil, Trash2, Heart, Activity, Brain, 
  Stethoscope, Baby, Home, UploadCloud, X, Star, 
  Bold, Italic, List, Type, Smile, Thermometer, Apple, Car
} from 'lucide-react'
import { toast } from 'sonner'

// --- CONSTANTS ---
const ICONS = [
  { name: 'Heart', icon: Heart }, 
  { name: 'Activity', icon: Activity },
  { name: 'Brain', icon: Brain }, 
  { name: 'Stethoscope', icon: Stethoscope },
  { name: 'Baby', icon: Baby }, 
  { name: 'Home', icon: Home },
  { name: 'Smile', icon: Smile },
  { name: 'Thermometer', icon: Thermometer },
  { name: 'Apple', icon: Apple },
  { name: 'Car', icon: Car },
  { name: 'Users', icon: Activity } // Fallback/Generic
]

// --- COMPONENTS ---

// Simple Rich Text Editor
const SimpleEditor = ({ value, onChange }: { value: string, onChange: (val: string) => void }) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const insertTag = (tag: string) => {
    const textarea = textareaRef.current
    if (!textarea) return

    const start = textarea.selectionStart
    const end = textarea.selectionEnd
    const text = textarea.value
    const before = text.substring(0, start)
    const after = text.substring(end, text.length)
    const selection = text.substring(start, end)

    let newText = ''
    if (tag === 'ul') {
        newText = `${before}\n<ul>\n  <li>${selection || 'List item'}</li>\n</ul>\n${after}`
    } else {
        newText = `${before}<${tag}>${selection}</${tag}>${after}`
    }
    
    onChange(newText)
    textarea.focus()
  }

  return (
    <div className="border border-slate-200 rounded-xl overflow-hidden bg-white focus-within:ring-2 focus-within:ring-blue-100 transition-all">
      <div className="flex gap-1 p-2 bg-slate-50 border-b border-slate-100">
        <Button type="button" variant="ghost" size="sm" onClick={() => insertTag('b')} className="h-8 w-8 p-0 hover:bg-white hover:shadow-sm"><Bold className="h-4 w-4" /></Button>
        <Button type="button" variant="ghost" size="sm" onClick={() => insertTag('i')} className="h-8 w-8 p-0 hover:bg-white hover:shadow-sm"><Italic className="h-4 w-4" /></Button>
        <Button type="button" variant="ghost" size="sm" onClick={() => insertTag('p')} className="h-8 w-8 p-0 hover:bg-white hover:shadow-sm"><Type className="h-4 w-4" /></Button>
        <Button type="button" variant="ghost" size="sm" onClick={() => insertTag('ul')} className="h-8 w-8 p-0 hover:bg-white hover:shadow-sm"><List className="h-4 w-4" /></Button>
      </div>
      <textarea
        ref={textareaRef}
        className="w-full h-48 p-4 text-sm font-mono focus:outline-none resize-none text-slate-600"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="<p>Type your description here...</p>"
      />
    </div>
  )
}

// --- MAIN PAGE ---

export default function AdminServices() {
  const supabase = createClient()
  const [services, setServices] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  
  const [isOpen, setIsOpen] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  
  const [formData, setFormData] = useState({
    id: '', 
    title: '', 
    slug: '', 
    summary: '', 
    full_content: '', // Deprecated, but keeping for safety if used
    long_description: '', // NEW FIELD
    icon_name: 'Heart', 
    image_url: '',
    is_featured: false,
    category: 'Premium Care',
    features_input: ''
  })

  // 1. Fetch Services
  const fetchServices = async () => {
    setLoading(true)
    const { data } = await supabase
      .from('services')
      .select('*')
      .order('display_order', { ascending: true })
      .order('created_at', { ascending: false })
      
    if (data) setServices(data)
    setLoading(false)
  }

  useEffect(() => { fetchServices() }, [])

  // 2. Handle Create
  const handleCreate = () => {
    setFormData({ 
      id: '', title: '', slug: '', summary: '', full_content: '', long_description: '',
      icon_name: 'Heart', image_url: '', is_featured: false,
      category: 'Premium Care',
      features_input: 'Licensed Professionals\nPersonalized Attention' 
    })
    setIsEditing(false)
    setIsOpen(true)
  }

  // 3. Handle Edit
  const handleEdit = (service: any) => {
    const featureString = Array.isArray(service.features) 
        ? service.features.join('\n') 
        : 'Licensed Professionals\nPersonalized Attention';

    setFormData({
      id: service.id,
      title: service.title || '',
      slug: service.slug || '',
      summary: service.summary || '',
      full_content: service.full_content || '',
      long_description: service.long_description || '', // Map existing data
      icon_name: service.icon_name || 'Heart',
      image_url: service.image_url || '',
      is_featured: service.is_featured === true,
      category: service.category || 'Premium Care',
      features_input: featureString
    })
    setIsEditing(true)
    setIsOpen(true)
  }

  // 4. Image Upload
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return
    setUploading(true)
    const file = e.target.files[0]
    const fileExt = file.name.split('.').pop()
    const fileName = `service-${Date.now()}.${fileExt}`
    
    try {
      const { error: uploadError } = await supabase.storage.from('images').upload(fileName, file)
      if (uploadError) throw uploadError
      const { data: { publicUrl } } = supabase.storage.from('images').getPublicUrl(fileName)
      setFormData(prev => ({ ...prev, image_url: publicUrl }))
      toast.success('Image uploaded!')
    } catch (error) { 
      toast.error('Error uploading image') 
    } finally { 
      setUploading(false) 
    }
  }

  const handleRemoveImage = () => { 
    setFormData(prev => ({ ...prev, image_url: '' })) 
  }

  // 5. Save
  const handleSave = async () => {
    if (!formData.title || !formData.summary) {
      toast.error('Title and Summary are required')
      return
    }

    setSaving(true)
    
    const featuresArray = formData.features_input
        .split('\n')
        .map(s => s.trim())
        .filter(s => s.length > 0);

    const payload = {
        title: formData.title, 
        slug: formData.slug, 
        summary: formData.summary,
        long_description: formData.long_description, // Save New Field
        icon_name: formData.icon_name,
        image_url: formData.image_url,
        is_featured: formData.is_featured,
        category: formData.category,
        features: featuresArray
    }
    
    let error;
    
    if (isEditing) {
      const res = await supabase.from('services').update(payload).eq('id', formData.id)
      error = res.error
    } else {
      const res = await supabase.from('services').insert([payload])
      error = res.error
    }

    if (error) {
      toast.error('Failed to save service: ' + error.message)
    } else {
      toast.success(isEditing ? 'Service updated!' : 'Service created!')
      setIsOpen(false)
      fetchServices()
    }
    setSaving(false)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this service?')) return
    const { error } = await supabase.from('services').delete().eq('id', id)
    if (error) toast.error('Failed to delete')
    else { 
      toast.success('Service deleted')
      fetchServices() 
    }
  }

  return (
    <div className="max-w-7xl mx-auto space-y-8 p-8 min-h-screen bg-slate-50/50">
      
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black text-[#111418]">Manage Services</h1>
          <p className="text-slate-500 font-medium mt-1">Add services and choose which ones appear on the home page.</p>
        </div>
        <Button onClick={handleCreate} className="bg-[#137fec] hover:bg-blue-600 h-11 px-6 rounded-xl font-bold shadow-lg shadow-blue-200">
          <Plus className="mr-2 h-4 w-4" /> Add Service
        </Button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-10 w-10 animate-spin text-slate-300" />
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {services.map((service) => {
            // Find icon case-insensitively
            const IconComp = ICONS.find(i => i.name.toLowerCase() === (service.icon_name || 'activity').toLowerCase())?.icon || Activity
            
            return (
              <Card key={service.id} className="group hover:shadow-xl hover:border-blue-100 transition-all border-slate-200 bg-white rounded-2xl overflow-hidden flex flex-col h-full">
                <CardHeader className="pb-4 relative">
                    {/* Featured Badge */}
                    {service.is_featured && (
                      <div className="absolute top-4 right-4">
                        <Badge className="bg-yellow-100 text-yellow-700 hover:bg-yellow-100 border-yellow-200 gap-1 rounded-full px-3">
                          <Star className="h-3 w-3 fill-yellow-600 text-yellow-600" /> Featured
                        </Badge>
                      </div>
                    )}
                    
                    <div className="flex justify-between items-start mb-4">
                      <div className="h-14 w-14 bg-blue-50 text-[#137fec] rounded-2xl flex items-center justify-center border border-blue-100 shadow-sm group-hover:scale-110 transition-transform">
                        <IconComp className="h-7 w-7" />
                      </div>
                    </div>
                    
                    <Badge variant="outline" className="mb-3 w-fit bg-slate-50 text-slate-500 border-slate-200 font-bold text-[10px] uppercase tracking-wider">
                       {service.category || 'General'}
                    </Badge>

                    <CardTitle className="text-xl font-black text-[#111418] mb-2 leading-tight">{service.title}</CardTitle>
                    <p className="text-sm text-slate-500 line-clamp-3 leading-relaxed">{service.summary}</p>
                    
                </CardHeader>
                
                <CardContent className="mt-auto pt-0">
                    {/* BALANCED BUTTONS - 50/50 SPLIT */}
                    <div className="grid grid-cols-2 gap-3 pt-4 border-t border-slate-100">
                        <Button variant="outline" className="w-full hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200 transition-colors font-bold" onClick={() => handleEdit(service)}>
                          <Pencil className="h-3.5 w-3.5 mr-2" /> Edit
                        </Button>
                        <Button variant="outline" className="w-full hover:bg-red-50 hover:text-red-600 hover:border-red-200 transition-colors font-bold text-slate-500" onClick={() => handleDelete(service.id)}>
                          <Trash2 className="h-3.5 w-3.5 mr-2" /> Delete
                        </Button>
                    </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}

      {/* CREATE / EDIT DIALOG */}
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto rounded-[2rem]">
          <DialogHeader className="mb-4">
            <DialogTitle className="text-2xl font-black text-[#111418]">{isEditing ? 'Edit Service' : 'Create New Service'}</DialogTitle>
          </DialogHeader>
          
          <div className="grid gap-8 py-2">
            
            {/* 1. BASIC INFO */}
            <div className="grid grid-cols-2 gap-6">
              <div className="col-span-2 md:col-span-1 space-y-2">
                <Label className="text-xs font-bold uppercase text-slate-400 tracking-wider">Service Title</Label>
                <Input 
                  className="h-11 rounded-xl font-bold"
                  value={formData.title} 
                  onChange={e => { 
                    const title = e.target.value; 
                    setFormData(prev => ({ 
                      ...prev, 
                      title, 
                      slug: !isEditing ? title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '') : prev.slug 
                    }))
                  }} 
                />
              </div>
              <div className="col-span-2 md:col-span-1 space-y-2">
                <Label className="text-xs font-bold uppercase text-slate-400 tracking-wider">Slug (URL)</Label>
                <Input 
                  value={formData.slug} 
                  onChange={e => setFormData({...formData, slug: e.target.value})} 
                  className="h-11 rounded-xl font-mono text-sm bg-slate-50" 
                />
              </div>
              <div className="col-span-2 md:col-span-1 space-y-2">
                 <Label className="text-xs font-bold uppercase text-slate-400 tracking-wider">Badge Category</Label>
                 <Input 
                    className="h-11 rounded-xl"
                    placeholder="e.g. Premium Care" 
                    value={formData.category}
                    onChange={e => setFormData({...formData, category: e.target.value})}
                 />
              </div>
              <div className="col-span-2 md:col-span-1 space-y-2">
                 <Label className="text-xs font-bold uppercase text-slate-400 tracking-wider">Features List</Label>
                 <Textarea 
                    placeholder="One feature per line..." 
                    value={formData.features_input}
                    onChange={e => setFormData({...formData, features_input: e.target.value})}
                    className="h-24 rounded-xl leading-relaxed"
                 />
              </div>
            </div>

            {/* 2. DESCRIPTION SECTIONS */}
            <div className="grid md:grid-cols-2 gap-6">
                 {/* Short Summary */}
                 <div className="space-y-2">
                    <Label className="text-xs font-bold uppercase text-slate-400 tracking-wider">Short Summary (Card)</Label>
                    <Textarea 
                      required 
                      value={formData.summary} 
                      onChange={e => setFormData({...formData, summary: e.target.value})} 
                      className="h-64 resize-none rounded-xl p-4"
                      placeholder="Brief description for the card..." 
                    />
                 </div>

                 {/* Detailed Rich Text */}
                 <div className="space-y-2">
                    <Label className="text-xs font-bold uppercase text-slate-400 tracking-wider">Detailed Description (Page)</Label>
                    <SimpleEditor 
                        value={formData.long_description} 
                        onChange={(val) => setFormData({...formData, long_description: val})} 
                    />
                 </div>
            </div>

            {/* 3. MEDIA & ICONS */}
            <div className="grid md:grid-cols-2 gap-6">
                 
                 {/* Featured Toggle */}
                 <div className="flex items-center space-x-2 bg-slate-50 p-4 rounded-xl border border-slate-100 h-fit">
                    <Checkbox 
                      id="featured" 
                      checked={formData.is_featured} 
                      onCheckedChange={(checked) => setFormData(prev => ({ ...prev, is_featured: checked === true }))}
                    />
                    <div className="grid gap-1.5 leading-none">
                      <Label htmlFor="featured" className="text-sm font-bold flex items-center gap-2 cursor-pointer">
                        Featured on Home Page <Star className="h-3 w-3 fill-yellow-500 text-yellow-500"/>
                      </Label>
                    </div>
                  </div>

                  {/* Icon Selection */}
                  <div className="col-span-2 space-y-3 bg-slate-50 p-6 rounded-xl border border-slate-100">
                    <Label className="text-xs font-bold uppercase text-slate-400 tracking-wider">Select Icon</Label>
                    <div className="flex gap-3 flex-wrap">
                      {ICONS.map((item) => { 
                        const ItemIcon = item.icon; 
                        return (
                          <div 
                            key={item.name} 
                            onClick={() => setFormData({...formData, icon_name: item.name})} 
                            className={`
                              h-12 w-12 rounded-xl border flex items-center justify-center cursor-pointer transition-all
                              ${formData.icon_name === item.name 
                                ? 'border-[#137fec] bg-blue-50 text-[#137fec] ring-2 ring-blue-200' 
                                : 'border-slate-200 text-slate-500 hover:bg-slate-50 hover:border-slate-300 bg-white'}
                            `}
                          >
                            <ItemIcon className="h-6 w-6" />
                          </div>
                        )
                      })}
                    </div>
                  </div>
            </div>

            {/* Image Upload */}
            <div className="space-y-2">
              <Label className="text-xs font-bold uppercase text-slate-400 tracking-wider">Banner Image</Label>
              {formData.image_url ? (
                <div className="relative h-48 w-full rounded-2xl overflow-hidden border border-slate-200 group shadow-sm">
                  <img src={formData.image_url} className="h-full w-full object-cover" />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <Button variant="destructive" size="sm" onClick={handleRemoveImage} className="rounded-full">
                      <X className="mr-2 h-4 w-4" /> Remove Image
                    </Button>
                  </div>
                </div>
              ) : (
                <Label htmlFor="service-upload" className="cursor-pointer group">
                  <div className="h-32 border-2 border-dashed border-slate-300 rounded-2xl flex flex-col items-center justify-center group-hover:bg-slate-50 group-hover:border-[#137fec]/50 transition-all">
                    {uploading ? (
                        <div className="flex flex-col items-center text-slate-500">
                          <Loader2 className="h-8 w-8 animate-spin mb-2" />
                          <span className="text-xs">Uploading...</span>
                        </div>
                    ) : (
                      <div className="text-center">
                        <UploadCloud className="h-6 w-6 mx-auto mb-2 text-slate-400 group-hover:text-[#137fec]" />
                        <span className="text-sm font-bold text-slate-600">Click to Upload Banner</span>
                      </div>
                    )}
                    <input id="service-upload" type="file" accept="image/*" className="hidden" onChange={handleImageUpload} disabled={uploading} />
                  </div>
                </Label>
              )}
            </div>

          </div>

          <DialogFooter className="gap-2 pt-4 border-t border-slate-100 mt-4">
            <Button variant="ghost" onClick={() => setIsOpen(false)} className="text-slate-400 hover:text-slate-600">Cancel</Button>
            <Button disabled={saving || uploading} onClick={handleSave} className="bg-[#137fec] hover:bg-blue-600 h-11 px-8 rounded-xl font-bold shadow-lg shadow-blue-200">
              {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : 'Save Service'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}