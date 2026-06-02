'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/utils/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Loader2, Save, LayoutTemplate, Phone, MapPin, Mail, ArrowRight, Image as ImageIcon } from 'lucide-react'
import { toast } from 'sonner'
import Link from 'next/link'

export default function AdminContactPage() {
  const supabase = createClient()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  
  // Data State
  const [content, setContent] = useState({
    title: '',       
    subtitle: '',    
    description: '', 
    image_url: ''    
  })

  // Settings Preview State (Read Only)
  const [settings, setSettings] = useState<any>(null)

  useEffect(() => {
    async function fetchData() {
      // 1. Fetch Content
      const { data: contentData } = await supabase
        .from('site_content')
        .select('*')
        .eq('section_name', 'contact')
        .single()
      
      // 2. Fetch Settings (for preview)
      const { data: settingsData } = await supabase
        .from('site_settings')
        .select('*')
        .single()
      
      // Safe State Update (Prevent Nulls)
      if (contentData) {
        setContent({
          title: contentData.title || '',
          subtitle: contentData.subtitle || '',
          description: contentData.description || '',
          image_url: contentData.image_url || ''
        })
      }
      if (settingsData) setSettings(settingsData)
      
      setLoading(false)
    }
    fetchData()
  }, [])

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return
    const file = e.target.files[0]
    const fileName = `contact-hero-${Math.random()}.${file.name.split('.').pop()}`
    
    const toastId = toast.loading("Uploading image...")
    
    try {
      const { error } = await supabase.storage.from('images').upload(fileName, file)
      if (error) throw error
      const { data } = supabase.storage.from('images').getPublicUrl(fileName)
      setContent(prev => ({ ...prev, image_url: data.publicUrl }))
      toast.success('Image uploaded!', { id: toastId })
    } catch (error) {
      toast.error('Error uploading image', { id: toastId })
    }
  }

  const handleSave = async () => {
    setSaving(true)
    
    // UPSERT: Creates the row if it doesn't exist, updates it if it does.
    const { error } = await supabase
      .from('site_content')
      .upsert({
        section_name: 'contact', // Key identifier
        title: content.title,
        subtitle: content.subtitle,
        description: content.description,
        image_url: content.image_url,
        cta_text: 'Contact Us', // Defaults
        cta_link: '/contact'    // Defaults
      }, { onConflict: 'section_name' })

    setSaving(false)
    
    if (error) {
      console.error("Save Error:", error)
      toast.error(`Failed to save: ${error.message}`)
    } else {
      toast.success('Contact page saved successfully!')
    }
  }

  if (loading) return <div className="p-20 text-center"><Loader2 className="h-8 w-8 animate-spin mx-auto text-[#137fec]"/></div>

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-20">
      
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-3xl font-black text-[#111418]">Edit Contact Page</h1>
          <p className="text-slate-500">Manage the text and layout of your public contact page.</p>
        </div>
        <Button onClick={handleSave} disabled={saving} className="bg-[#137fec] font-bold h-10 shadow-md">
          {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
          Save Changes
        </Button>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        
        {/* LEFT COLUMN: Main Text Editors */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* 1. HERO SECTION EDITOR */}
          <Card className="border-l-4 border-l-[#111418] shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2">
                <LayoutTemplate className="h-5 w-5 text-slate-500"/> 
                Hero Section
              </CardTitle>
              <CardDescription>The dark banner at the top of the page.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Hero Title</Label>
                {/* SAFE INPUT: Added || '' */}
                <Input 
                  value={content.title || ''} 
                  onChange={e => setContent({...content, title: e.target.value})} 
                  placeholder="e.g., Contact Us"
                  className="font-bold text-lg"
                />
              </div>
              <div className="space-y-2">
                <Label>Hero Subtext</Label>
                {/* SAFE INPUT: Added || '' */}
                <Textarea 
                  value={content.subtitle || ''} 
                  onChange={e => setContent({...content, subtitle: e.target.value})} 
                  placeholder="e.g., Have questions or ready to book a service? We are here to help 24/7."
                  className="h-20"
                />
              </div>
               <div className="space-y-2 pt-2 border-t border-slate-100">
                <Label className="flex items-center gap-2"><ImageIcon className="h-4 w-4 text-slate-400"/> Background Image</Label>
                <div className="flex items-center gap-4">
                  {content.image_url ? (
                    <img src={content.image_url} className="h-16 w-32 object-cover rounded-md border border-slate-200" alt="Banner" />
                  ) : (
                    <div className="h-16 w-32 bg-slate-100 rounded-md border border-slate-200 flex items-center justify-center text-xs text-slate-400">No Image</div>
                  )}
                  <Input type="file" onChange={handleImageUpload} className="text-sm" />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* 2. BODY CONTENT EDITOR */}
          <Card className="border-l-4 border-l-[#137fec] shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="h-5 w-5 text-slate-500"/> 
                Main Content Area
              </CardTitle>
              <CardDescription>The intro text above the contact details (Left side).</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
               <div className="bg-slate-50 p-3 rounded text-xs text-slate-500 mb-2 border border-slate-200">
                  <strong>Note:</strong> The title "Get in Touch" is fixed. You can edit the paragraph below it.
               </div>
              <div className="space-y-2">
                <Label>Intro Paragraph</Label>
                {/* SAFE INPUT: Added || '' */}
                <Textarea 
                  value={content.description || ''} 
                  onChange={e => setContent({...content, description: e.target.value})} 
                  placeholder="e.g., Whether you need immediate assistance or just want to inquire..."
                  className="h-32 leading-relaxed"
                />
              </div>
            </CardContent>
          </Card>

        </div>

        {/* RIGHT COLUMN: Settings Preview */}
        <div className="space-y-6">
           <Card className="bg-slate-50 border border-slate-200 shadow-none">
             <CardHeader className="pb-3">
               <CardTitle className="text-base font-bold text-slate-700">Contact Details Preview</CardTitle>
               <CardDescription className="text-xs">
                 These are managed in Global Settings.
               </CardDescription>
             </CardHeader>
             <CardContent className="space-y-4 text-sm text-slate-600">
                <div className="flex items-start gap-3">
                  <Phone className="h-4 w-4 mt-0.5 text-[#137fec]"/>
                  <div>
                    <span className="font-bold block text-slate-800">Phone</span>
                    {settings?.contact_phone || 'Not set'}
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Mail className="h-4 w-4 mt-0.5 text-[#137fec]"/>
                  <div>
                    <span className="font-bold block text-slate-800">Email</span>
                    {settings?.contact_email || 'Not set'}
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin className="h-4 w-4 mt-0.5 text-[#137fec]"/>
                  <div>
                    <span className="font-bold block text-slate-800">Address</span>
                    {settings?.address || 'Not set'}
                  </div>
                </div>

                <Link href="/admin/settings" className="block pt-2">
                  <Button variant="outline" className="w-full text-[#137fec] border-[#137fec] hover:bg-blue-50">
                    Edit Contact Details <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
             </CardContent>
           </Card>

           <div className="bg-blue-50 p-4 rounded-xl border border-blue-100">
             <h4 className="font-bold text-[#137fec] mb-2 text-sm">Booking Form</h4>
             <p className="text-xs text-slate-600 leading-relaxed">
               The "Book a Service" form on the right side of the page is automated. It always allows users to select from your active Services list.
             </p>
           </div>
        </div>

      </div>
    </div>
  )
}

function MessageSquare(props: any) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </svg>
  )
}