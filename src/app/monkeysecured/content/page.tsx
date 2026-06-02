'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/utils/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Loader2, Save, Home, Info, Briefcase, Phone } from 'lucide-react'
import { toast } from 'sonner'

export default function SiteContentManager() {
  const supabase = createClient()
  const [content, setContent] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)

  // Fetch Content
  useEffect(() => {
    async function fetchContent() {
      const { data } = await supabase.from('site_content').select('*')
      if (data) setContent(data)
      setLoading(false)
    }
    fetchContent()
  }, [])

  // Handle Text Change
  const handleChange = (section: string, field: string, value: string) => {
    setContent(prev => prev.map(item => 
      item.section_name === section ? { ...item, [field]: value } : item
    ))
  }

  // Handle Image Upload
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, section: string) => {
    if (!e.target.files || e.target.files.length === 0) return
    setUploading(true)
    const file = e.target.files[0]
    const fileName = `content-${section}-${Math.random()}.${file.name.split('.').pop()}`
    
    try {
      const { error } = await supabase.storage.from('images').upload(fileName, file)
      if (error) throw error
      const { data } = supabase.storage.from('images').getPublicUrl(fileName)
      handleChange(section, 'image_url', data.publicUrl)
      toast.success('Image uploaded!')
    } catch (error) {
      toast.error('Error uploading image')
    } finally {
      setUploading(false)
    }
  }

  // Save All Changes
  const handleSave = async () => {
    setSaving(true)
    let errors = false

    for (const item of content) {
      const { error } = await supabase
        .from('site_content')
        .update({
          title: item.title,
          subtitle: item.subtitle,
          description: item.description,
          image_url: item.image_url,
          cta_text: item.cta_text,
          cta_link: item.cta_link
        })
        .eq('section_name', item.section_name)
      
      if (error) errors = true
    }

    setSaving(false)
    if (errors) toast.error('Some changes failed to save')
    else toast.success('All pages updated successfully!')
  }

  if (loading) return <div className="text-center py-20"><Loader2 className="h-8 w-8 animate-spin mx-auto text-[#137fec]"/></div>

  // Helper to safely get data for a section
  const getSection = (name: string) => content.find(c => c.section_name === name) || {}

  return (
    <div className="max-w-5xl mx-auto pb-20 space-y-6">
      
      {/* Page Header */}
      <div className="flex items-center justify-between border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-2xl font-bold text-[#111418]">Site Content Manager</h1>
          <p className="text-sm text-slate-500">Edit the text and banners for your main website pages.</p>
        </div>
        <Button onClick={handleSave} disabled={saving} className="bg-[#137fec] font-bold h-9 shadow-md">
          {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
          Save All Changes
        </Button>
      </div>

      {/* TABS NAVIGATION */}
      <Tabs defaultValue="home" className="w-full">
        <TabsList className="grid w-full grid-cols-4 mb-8 bg-slate-100 p-1 rounded-xl h-auto shadow-inner">
          <TabsTrigger value="home" className="py-3 data-[state=active]:bg-white data-[state=active]:shadow-sm data-[state=active]:text-[#137fec] font-bold">
            <Home className="mr-2 h-4 w-4" /> Home Page
          </TabsTrigger>
          <TabsTrigger value="about" className="py-3 data-[state=active]:bg-white data-[state=active]:shadow-sm data-[state=active]:text-[#137fec] font-bold">
            <Info className="mr-2 h-4 w-4" /> About Page
          </TabsTrigger>
          <TabsTrigger value="services" className="py-3 data-[state=active]:bg-white data-[state=active]:shadow-sm data-[state=active]:text-[#137fec] font-bold">
            <Briefcase className="mr-2 h-4 w-4" /> Services Page
          </TabsTrigger>
          <TabsTrigger value="contact" className="py-3 data-[state=active]:bg-white data-[state=active]:shadow-sm data-[state=active]:text-[#137fec] font-bold">
            <Phone className="mr-2 h-4 w-4" /> Contact Page
          </TabsTrigger>
        </TabsList>

        {/* 1. HOME TAB */}
        <TabsContent value="home">
          <Card className="border-t-4 border-t-[#137fec]">
            <CardHeader><CardTitle>Home Page Hero</CardTitle><CardDescription>The main banner on your landing page.</CardDescription></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2"><Label>Main Headline</Label><Input value={getSection('home').title || ''} onChange={e => handleChange('home', 'title', e.target.value)} /></div>
              <div className="space-y-2"><Label>Subtitle</Label><Input value={getSection('home').subtitle || ''} onChange={e => handleChange('home', 'subtitle', e.target.value)} /></div>
              <div className="space-y-2"><Label>Hero Image</Label><div className="flex items-center gap-4">{getSection('home').image_url && <img src={getSection('home').image_url} className="h-16 w-24 object-cover rounded border" />}<Input type="file" onChange={e => handleImageUpload(e, 'home')} disabled={uploading} /></div></div>
              <div className="grid grid-cols-2 gap-4">
                 <div className="space-y-2"><Label>Button Text</Label><Input value={getSection('home').cta_text || ''} onChange={e => handleChange('home', 'cta_text', e.target.value)} /></div>
                 <div className="space-y-2"><Label>Button Link</Label><Input value={getSection('home').cta_link || ''} onChange={e => handleChange('home', 'cta_link', e.target.value)} /></div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* 2. ABOUT TAB */}
        <TabsContent value="about">
          <Card className="border-t-4 border-t-purple-500">
            <CardHeader><CardTitle>About Page Content</CardTitle><CardDescription>Edit the story and mission.</CardDescription></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2"><Label>Section Title</Label><Input value={getSection('about').title || ''} onChange={e => handleChange('about', 'title', e.target.value)} /></div>
              <div className="space-y-2"><Label>Full Description</Label><Textarea className="h-40" value={getSection('about').description || ''} onChange={e => handleChange('about', 'description', e.target.value)} /></div>
              <div className="space-y-2"><Label>About Image</Label><div className="flex items-center gap-4">{getSection('about').image_url && <img src={getSection('about').image_url} className="h-16 w-16 object-cover rounded border" />}<Input type="file" onChange={e => handleImageUpload(e, 'about')} disabled={uploading} /></div></div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* 3. SERVICES TAB */}
        <TabsContent value="services">
          <Card className="border-t-4 border-t-orange-500">
            <CardHeader><CardTitle>Services Page Header</CardTitle><CardDescription>The intro text that appears above your service list.</CardDescription></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2"><Label>Page Headline</Label><Input value={getSection('services').title || ''} onChange={e => handleChange('services', 'title', e.target.value)} /></div>
              <div className="space-y-2"><Label>Subtitle</Label><Input value={getSection('services').subtitle || ''} onChange={e => handleChange('services', 'subtitle', e.target.value)} /></div>
              <div className="space-y-2"><Label>Intro Text</Label><Textarea className="h-20" value={getSection('services').description || ''} onChange={e => handleChange('services', 'description', e.target.value)} /></div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* 4. CONTACT TAB */}
        <TabsContent value="contact">
          <Card className="border-t-4 border-t-green-500">
            <CardHeader><CardTitle>Contact Page Content</CardTitle><CardDescription>Customize the text above your contact form.</CardDescription></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2"><Label>Page Headline</Label><Input value={getSection('contact').title || ''} onChange={e => handleChange('contact', 'title', e.target.value)} /></div>
              <div className="space-y-2"><Label>Intro Message</Label><Textarea className="h-24" value={getSection('contact').description || ''} onChange={e => handleChange('contact', 'description', e.target.value)} /></div>
            </CardContent>
          </Card>
        </TabsContent>

      </Tabs>
    </div>
  )
}