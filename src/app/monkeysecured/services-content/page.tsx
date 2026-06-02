'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/utils/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Checkbox } from "@/components/ui/checkbox"
import { Loader2, Save, UploadCloud, Image as ImageIcon, X, Eye, EyeOff } from 'lucide-react'
import { toast } from 'sonner'

const PAGE_ID = '00000000-0000-0000-0000-000000000001';

export default function AdminServicesContent() {
  const supabase = createClient()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)

  const [formData, setFormData] = useState({
    hero_title: '',
    hero_subtitle: '',
    hero_badge: '',
    hero_bg_image: '',
    training_title: '',
    training_description: '',
    training_list_input: '',
    training_show_card: true,  // New Toggle
    training_button_link: ''   // New Link
  })

  // 1. Fetch Content
  useEffect(() => {
    const fetchContent = async () => {
      const { data } = await supabase
        .from('services_page_content')
        .select('*')
        .eq('id', PAGE_ID)
        .single()
      
      if (data) {
        setFormData({
            hero_title: data.hero_title || '',
            hero_subtitle: data.hero_subtitle || '',
            hero_badge: data.hero_badge || '',
            hero_bg_image: data.hero_bg_image || '',
            training_title: data.training_title || '',
            training_description: data.training_description || '',
            training_list_input: Array.isArray(data.training_list) ? data.training_list.join('\n') : '',
            training_show_card: data.training_show_card !== false, // Defaults to true if null
            training_button_link: data.training_button_link || '/training'
        })
      }
      setLoading(false)
    }
    fetchContent()
  }, [])

  // 2. Image Handlers
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.length) return
    setUploading(true)
    const file = e.target.files[0]
    const fileName = `services-hero-${Math.random()}.${file.name.split('.').pop()}`
    
    try {
      const { error } = await supabase.storage.from('images').upload(fileName, file)
      if (error) throw error
      const { data } = supabase.storage.from('images').getPublicUrl(fileName)
      setFormData(prev => ({ ...prev, hero_bg_image: data.publicUrl }))
      toast.success('Background uploaded!')
    } catch { toast.error('Upload failed') } finally { setUploading(false) }
  }

  const handleRemoveImage = () => {
    setFormData(prev => ({ ...prev, hero_bg_image: '' })) // Clear string to remove
  }

  // 3. Save
  const handleSave = async () => {
    setSaving(true)
    
    const trainingList = formData.training_list_input.split('\n').filter(s => s.trim() !== '')

    const { error } = await supabase
      .from('services_page_content')
      .update({
        hero_title: formData.hero_title,
        hero_subtitle: formData.hero_subtitle,
        hero_badge: formData.hero_badge,
        hero_bg_image: formData.hero_bg_image,
        training_title: formData.training_title,
        training_description: formData.training_description,
        training_list: trainingList,
        training_show_card: formData.training_show_card,
        training_button_link: formData.training_button_link,
        updated_at: new Date().toISOString()
      })
      .eq('id', PAGE_ID)

    if (error) toast.error('Failed to save changes')
    else toast.success('Services page updated!')
    
    setSaving(false)
  }

  if (loading) return <div className="p-10 text-center">Loading editor...</div>

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-20">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-black text-[#111418]">Edit Services Page</h1>
        <Button onClick={handleSave} disabled={saving} className="bg-[#137fec]">
          {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
          Save Changes
        </Button>
      </div>

      {/* HERO SECTION */}
      <Card>
        <CardHeader>
          <CardTitle>Hero Section</CardTitle>
          <CardDescription>Top banner content.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
           <div className="space-y-2">
             <Label>Small Badge Text</Label>
             <Input value={formData.hero_badge} onChange={e => setFormData({...formData, hero_badge: e.target.value})} />
           </div>
           <div className="space-y-2">
             <Label>Main Title</Label>
             <Input value={formData.hero_title} onChange={e => setFormData({...formData, hero_title: e.target.value})} className="font-bold text-lg" />
           </div>
           <div className="space-y-2">
             <Label>Subtitle</Label>
             <Textarea value={formData.hero_subtitle} onChange={e => setFormData({...formData, hero_subtitle: e.target.value})} />
           </div>
           
           <div className="space-y-2">
             <Label>Background Image</Label>
             <div className="flex gap-4 items-start bg-slate-50 p-4 rounded border">
                {formData.hero_bg_image ? (
                  <div className="relative group">
                    <img src={formData.hero_bg_image} className="h-24 w-40 object-cover rounded border border-slate-200" />
                    <button 
                        onClick={handleRemoveImage}
                        className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1.5 shadow-md hover:bg-red-600 transition-colors"
                        title="Remove Image"
                    >
                        <X className="h-3 w-3" />
                    </button>
                  </div>
                ) : (
                  <div className="h-24 w-40 bg-slate-200 rounded flex flex-col items-center justify-center text-slate-400 border border-dashed border-slate-300">
                    <ImageIcon className="h-6 w-6 mb-1" />
                    <span className="text-[10px]">No Image</span>
                  </div>
                )}
                
                <div className="flex-1">
                   <Label htmlFor="hero-upload" className="cursor-pointer inline-flex items-center gap-2 bg-white border border-slate-300 hover:bg-slate-50 px-3 py-2 rounded text-sm font-medium transition-colors">
                      <UploadCloud className="h-4 w-4" /> Upload New Image
                   </Label>
                   <Input id="hero-upload" type="file" className="hidden" onChange={handleImageUpload} disabled={uploading} />
                   <p className="text-xs text-slate-500 mt-2">
                     Recommended: 1920x600px.<br/>
                     If removed, a clean dark blue background will be used.
                   </p>
                </div>
             </div>
           </div>
        </CardContent>
      </Card>

      {/* TRAINING CARD SECTION */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
                <CardTitle>Training Promo Card</CardTitle>
                <CardDescription>The blue card at the end of the services list.</CardDescription>
            </div>
            <div className="flex items-center space-x-2 bg-slate-100 px-3 py-2 rounded-lg border border-slate-200">
                <Checkbox 
                    id="show_card" 
                    checked={formData.training_show_card} 
                    onCheckedChange={(c) => setFormData(prev => ({ ...prev, training_show_card: c === true }))}
                />
                <Label htmlFor="show_card" className="cursor-pointer font-bold text-sm flex items-center gap-2">
                    {formData.training_show_card ? <Eye className="h-4 w-4 text-green-600"/> : <EyeOff className="h-4 w-4 text-slate-400"/>}
                    {formData.training_show_card ? 'Visible' : 'Hidden'}
                </Label>
            </div>
          </div>
        </CardHeader>
        
        {/* Conditional Input Rendering */}
        {formData.training_show_card && (
            <CardContent className="space-y-4 animate-in fade-in slide-in-from-top-2 duration-300">
                <div className="space-y-2">
                    <Label>Card Title</Label>
                    <Input value={formData.training_title} onChange={e => setFormData({...formData, training_title: e.target.value})} />
                </div>
                <div className="space-y-2">
                    <Label>Card Description</Label>
                    <Textarea value={formData.training_description} onChange={e => setFormData({...formData, training_description: e.target.value})} />
                </div>
                <div className="space-y-2">
                    <Label>Button Destination (Link)</Label>
                    <Input 
                        placeholder="e.g. /training or /contact" 
                        value={formData.training_button_link} 
                        onChange={e => setFormData({...formData, training_button_link: e.target.value})} 
                    />
                </div>
                <div className="space-y-2">
                    <Label>Checklist Items (One per line)</Label>
                    <Textarea 
                        value={formData.training_list_input} 
                        onChange={e => setFormData({...formData, training_list_input: e.target.value})} 
                        className="min-h-25 font-mono text-sm"
                    />
                </div>
            </CardContent>
        )}
      </Card>
    </div>
  )
}