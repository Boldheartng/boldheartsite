'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/utils/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Loader2, Save, Image as ImageIcon, ExternalLink, UploadCloud, CheckCircle2 } from 'lucide-react'
import { toast } from 'sonner' 
import Link from 'next/link'

// THE MASTER ID (Must match the SQL above)
const MASTER_ID = '00000000-0000-0000-0000-000000000000';

export default function AdminEditHome() {
  const supabase = createClient()
  
  // Loading States
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [savedSuccess, setSavedSuccess] = useState(false)

  // Form Data
  const [formData, setFormData] = useState({
    hero_title: '',
    hero_subtitle: '',
    hero_image_url: '',
    hero_cta_text: 'Register for Training',
    about_title: '',
    about_description: '',
    about_image_url: '',
    stats_experience: '10+',
    stats_satisfaction: '98%'
  })

  // 1. Fetch the MASTER ROW
  useEffect(() => {
    const fetchData = async () => {
      try {
        const { data, error } = await supabase
          .from('home_content')
          .select('*')
          .eq('id', MASTER_ID) // <--- Only fetch the master row
          .single()
        
        if (data) {
          setFormData({
            hero_title: data.hero_title || '',
            hero_subtitle: data.hero_subtitle || '',
            hero_image_url: data.hero_image_url || '',
            hero_cta_text: data.hero_cta_text || 'Register for Training',
            about_title: data.about_title || '',
            about_description: data.about_description || '',
            about_image_url: data.about_image_url || '',
            stats_experience: data.stats_experience || '10+',
            stats_satisfaction: data.stats_satisfaction || '98%'
          })
        }
      } catch (err) {
        console.error("Error fetching master row:", err)
      } finally {
        setFetching(false)
      }
    }
    fetchData()
  }, [])

  // 2. IMAGE UPLOAD HANDLER
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, field: 'hero_image_url' | 'about_image_url') => {
    if (!e.target.files || e.target.files.length === 0) return
    
    setUploading(true)
    const file = e.target.files[0]
    const fileExt = file.name.split('.').pop()
    const fileName = `${Math.random()}.${fileExt}`
    const filePath = `home/${fileName}` 

    try {
      const { error: uploadError } = await supabase.storage
        .from('images') 
        .upload(filePath, file)

      if (uploadError) throw uploadError

      const { data: { publicUrl } } = supabase.storage
        .from('images')
        .getPublicUrl(filePath)

      setFormData(prev => ({ ...prev, [field]: publicUrl }))
      toast.success('Image uploaded! Remember to Save.')
      
    } catch (error: any) {
      toast.error('Upload failed: ' + error.message)
      console.error("Upload Error:", error)
    } finally {
      setUploading(false)
    }
  }

  // 3. SAVE HANDLER (Updates Master Row Only)
  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setSavedSuccess(false)

    try {
      const payload = {
        ...formData,
        updated_at: new Date().toISOString()
      }

      // ALWAYS Update the specific master ID
      const { error } = await supabase
        .from('home_content')
        .update(payload)
        .eq('id', MASTER_ID)

      if (error) throw error

      setSavedSuccess(true)
      toast.success('Homepage updated successfully!')
      setTimeout(() => setSavedSuccess(false), 2000)

    } catch (err: any) {
      console.error("Save Error:", err)
      toast.error(`Save Failed: ${err.message}`)
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  if (fetching) return <div className="p-8 text-center">Loading content...</div>

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-10">
      
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black text-[#111418]">Edit Home Page</h1>
          <p className="text-slate-500">Manage the hero section and about content.</p>
        </div>
        <Link href="/" target="_blank">
            <Button variant="outline" size="sm">
                <ExternalLink className="mr-2 h-4 w-4" /> View Live Site
            </Button>
        </Link>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        
        <Tabs defaultValue="hero" className="w-full">
            <TabsList className="grid w-full grid-cols-2 lg:w-full mb-6">
                <TabsTrigger value="hero">Hero Section</TabsTrigger>
                <TabsTrigger value="about">About Section</TabsTrigger>
            </TabsList>

            {/* --- HERO TAB --- */}
            <TabsContent value="hero">
                <Card className="border-slate-200 shadow-sm">
                  <CardHeader>
                    <CardTitle>Hero Configuration</CardTitle>
                    <CardDescription>The main banner area visible on load.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    
                    <div className="space-y-2">
                      <Label htmlFor="hero_title">Main Headline</Label>
                      <Input 
                        id="hero_title" 
                        name="hero_title" 
                        value={formData.hero_title} 
                        onChange={handleChange}
                        className="font-bold text-lg"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="hero_subtitle">Subtitle / Description</Label>
                      <Textarea 
                        id="hero_subtitle" 
                        name="hero_subtitle" 
                        value={formData.hero_subtitle} 
                        onChange={handleChange}
                        className="min-h-32"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="hero_cta_text">Button Text</Label>
                      <Input 
                        id="hero_cta_text" 
                        name="hero_cta_text" 
                        value={formData.hero_cta_text} 
                        onChange={handleChange}
                      />
                    </div>

                    <div className="space-y-3 bg-slate-50 p-4 rounded-xl border border-slate-100">
                      <Label>Hero Background Image</Label>
                      <div className="flex items-start gap-4">
                        <div className="h-24 w-40 bg-slate-200 rounded-lg overflow-hidden border border-slate-300 shrink-0 flex items-center justify-center relative">
                           {formData.hero_image_url ? (
                             <img src={formData.hero_image_url} alt="Hero" className="h-full w-full object-cover" />
                           ) : (
                             <ImageIcon className="h-8 w-8 text-slate-400" />
                           )}
                        </div>
                        <div className="flex-1">
                           <div className="relative">
                              <Input 
                                type="file" 
                                accept="image/*"
                                disabled={uploading}
                                onChange={(e) => handleImageUpload(e, 'hero_image_url')}
                                className="pl-10 cursor-pointer pt-1.5"
                              />
                              <UploadCloud className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
                           </div>
                           <p className="text-xs text-slate-500 mt-2">
                             {uploading ? 'Uploading...' : 'Recommended size: 1920x1080px (Max 5MB)'}
                           </p>
                        </div>
                      </div>
                    </div>

                  </CardContent>
                </Card>
            </TabsContent>

            {/* --- ABOUT TAB --- */}
            <TabsContent value="about">
                <Card className="border-slate-200 shadow-sm">
                  <CardHeader>
                    <CardTitle>About Section</CardTitle>
                    <CardDescription>The introduction section below the hero.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    
                    <div className="space-y-2">
                      <Label htmlFor="about_title">Section Title</Label>
                      <Input 
                        id="about_title" 
                        name="about_title" 
                        value={formData.about_title} 
                        onChange={handleChange}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="about_description">About Description</Label>
                      <Textarea 
                        id="about_description" 
                        name="about_description" 
                        value={formData.about_description} 
                        onChange={handleChange}
                        rows={5}
                      />
                    </div>

                    <div className="grid md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                          <Label htmlFor="stats_experience">Years Experience</Label>
                          <Input 
                            id="stats_experience" 
                            name="stats_experience" 
                            value={formData.stats_experience} 
                            onChange={handleChange}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="stats_satisfaction">Satisfaction Rate</Label>
                          <Input 
                            id="stats_satisfaction" 
                            name="stats_satisfaction" 
                            value={formData.stats_satisfaction} 
                            onChange={handleChange}
                          />
                        </div>
                    </div>

                    <div className="space-y-3 bg-slate-50 p-4 rounded-xl border border-slate-100">
                      <Label>About Image</Label>
                      <div className="flex items-start gap-4">
                        <div className="h-24 w-32 bg-slate-200 rounded-lg overflow-hidden border border-slate-300 shrink-0 flex items-center justify-center">
                           {formData.about_image_url ? (
                             <img src={formData.about_image_url} alt="About" className="h-full w-full object-cover" />
                           ) : (
                             <ImageIcon className="h-8 w-8 text-slate-400" />
                           )}
                        </div>
                        <div className="flex-1">
                           <div className="relative">
                              <Input 
                                type="file" 
                                accept="image/*"
                                disabled={uploading}
                                onChange={(e) => handleImageUpload(e, 'about_image_url')}
                                className="pl-10 cursor-pointer pt-1.5"
                              />
                              <UploadCloud className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
                           </div>
                           <p className="text-xs text-slate-500 mt-2">
                             {uploading ? 'Uploading...' : 'Recommended size: 800x600px'}
                           </p>
                        </div>
                      </div>
                    </div>

                  </CardContent>
                </Card>
            </TabsContent>
        </Tabs>

        {/* SAVE BUTTON */}
        <div className="flex justify-end pt-4 sticky bottom-6 z-10">
          <Button 
            type="submit" 
            disabled={loading || uploading || savedSuccess} 
            className={`
                h-14 px-8 font-bold text-lg shadow-xl transition-all duration-300
                ${savedSuccess 
                    ? "bg-green-600 hover:bg-green-700 text-white w-full md:w-auto" 
                    : "bg-[#137fec] hover:bg-blue-600 text-white w-full md:w-auto"
                }
            `}
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Saving...
              </>
            ) : savedSuccess ? (
              <>
                <CheckCircle2 className="mr-2 h-6 w-6" /> Saved Successfully!
              </>
            ) : (
              <>
                <Save className="mr-2 h-5 w-5" /> Save All Changes
              </>
            )}
          </Button>
        </div>

      </form>
    </div>
  )
}