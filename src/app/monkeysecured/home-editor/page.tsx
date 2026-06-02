'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/utils/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Card } from '@/components/ui/card'
import { Loader2, Save, LayoutTemplate } from 'lucide-react'
import { toast } from 'sonner'

export default function HomeEditor() {
  const supabase = createClient()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  
  // Initialize with layout_type default
  const [formData, setFormData] = useState({
    id: '',
    hero_title: '',
    hero_subtitle: '',
    hero_image_url: '',
    hero_cta_text: '',
    about_title: '',
    about_description: '',
    about_image_url: '',
    stats_experience: '',
    stats_satisfaction: '',
    layout_type: 'classic' // Default
  })

  // Fetch Data
  useEffect(() => {
    const fetchData = async () => {
      // We use a specific ID or just fetch the first row
      const { data, error } = await supabase.from('home_content').select('*').single()
      
      if (data) {
        setFormData(data)
      } else if (!data) {
        // If no data exists, create a dummy ID for the insert
        setFormData(prev => ({ ...prev, id: '00000000-0000-0000-0000-000000000000' }))
      }
      setLoading(false)
    }
    fetchData()
  }, [])

  // Save Data
  const handleSave = async () => {
    setSaving(true)
    
    // We upsert based on the ID. If it doesn't exist, it creates it.
    const { error } = await supabase
      .from('home_content')
      .upsert(formData)

    if (error) {
      toast.error('Failed to save changes: ' + error.message)
    } else {
      toast.success('Website updated successfully!')
    }
    setSaving(false)
  }

  if (loading) return <div className="p-20 flex justify-center"><Loader2 className="animate-spin" /></div>

  return (
    <div className="max-w-4xl mx-auto p-8 pb-20 space-y-8">
      <div className="flex justify-between items-center border-b pb-6">
        <div>
          <h1 className="text-3xl font-black text-[#111418]">Home Page Editor</h1>
          <p className="text-slate-500">Update your hero section, about text, and layout.</p>
        </div>
        <Button onClick={handleSave} disabled={saving} className="bg-[#137fec] hover:bg-blue-600 font-bold shadow-lg shadow-blue-200">
          {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
          Save Changes
        </Button>
      </div>

      {/* --- LAYOUT SELECTOR (NEW) --- */}
      <Card className="p-6 border-slate-200 shadow-sm bg-slate-50/50">
        <div className="flex items-center gap-2 mb-4">
             <LayoutTemplate className="h-5 w-5 text-[#137fec]" />
             <h3 className="text-lg font-bold text-slate-900">Website Theme</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {['classic', 'modern', 'bold'].map((type) => (
            <div 
                key={type}
                onClick={() => setFormData({...formData, layout_type: type})}
                className={`cursor-pointer border-2 rounded-xl p-4 text-center transition-all bg-white ${
                formData.layout_type === type 
                    ? 'border-[#137fec] ring-2 ring-blue-100 shadow-md' 
                    : 'border-slate-100 hover:border-slate-300'
                }`}
            >
                <div className="font-bold uppercase text-sm mb-1 text-slate-900">{type} Theme</div>
                <div className="text-[10px] text-slate-500 font-medium">
                {type === 'classic' && 'Clean, Corporate, Standard'}
                {type === 'modern' && 'Soft, Split-Hero, Friendly'}
                {type === 'bold' && 'Dark, High-Contrast, Impactful'}
                </div>
            </div>
            ))}
        </div>
      </Card>

      {/* HERO SECTION */}
      <Card className="p-6 border-slate-200 shadow-sm">
        <h3 className="text-lg font-bold mb-4 text-slate-900">Hero Section</h3>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label className="font-bold text-slate-500 text-xs uppercase">Main Headline</Label>
            <Input value={formData.hero_title} onChange={e => setFormData({...formData, hero_title: e.target.value})} className="font-bold text-lg" />
          </div>
          <div className="space-y-2">
            <Label className="font-bold text-slate-500 text-xs uppercase">Subtitle</Label>
            <Textarea value={formData.hero_subtitle} onChange={e => setFormData({...formData, hero_subtitle: e.target.value})} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
                <Label className="font-bold text-slate-500 text-xs uppercase">Hero Image URL</Label>
                <Input value={formData.hero_image_url} onChange={e => setFormData({...formData, hero_image_url: e.target.value})} className="font-mono text-xs" />
            </div>
            <div className="space-y-2">
                <Label className="font-bold text-slate-500 text-xs uppercase">Button Text</Label>
                <Input value={formData.hero_cta_text} onChange={e => setFormData({...formData, hero_cta_text: e.target.value})} />
            </div>
          </div>
        </div>
      </Card>

      {/* ABOUT SECTION */}
      <Card className="p-6 border-slate-200 shadow-sm">
        <h3 className="text-lg font-bold mb-4 text-slate-900">About Section</h3>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label className="font-bold text-slate-500 text-xs uppercase">About Title</Label>
            <Input value={formData.about_title} onChange={e => setFormData({...formData, about_title: e.target.value})} className="font-bold" />
          </div>
          <div className="space-y-2">
            <Label className="font-bold text-slate-500 text-xs uppercase">Description</Label>
            <Textarea className="h-32" value={formData.about_description} onChange={e => setFormData({...formData, about_description: e.target.value})} />
          </div>
          <div className="space-y-2">
            <Label className="font-bold text-slate-500 text-xs uppercase">About Image URL</Label>
            <Input value={formData.about_image_url} onChange={e => setFormData({...formData, about_image_url: e.target.value})} className="font-mono text-xs" />
          </div>
          <div className="grid grid-cols-2 gap-4">
             <div className="space-y-2">
                <Label className="font-bold text-slate-500 text-xs uppercase">Years Experience</Label>
                <Input value={formData.stats_experience} onChange={e => setFormData({...formData, stats_experience: e.target.value})} />
             </div>
             <div className="space-y-2">
                <Label className="font-bold text-slate-500 text-xs uppercase">Satisfaction %</Label>
                <Input value={formData.stats_satisfaction} onChange={e => setFormData({...formData, stats_satisfaction: e.target.value})} />
             </div>
          </div>
        </div>
      </Card>
    </div>
  )
}