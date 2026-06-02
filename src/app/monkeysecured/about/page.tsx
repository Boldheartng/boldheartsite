'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/utils/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Loader2, Save, UploadCloud } from 'lucide-react'
import { toast } from 'sonner'

export default function AdminEditAbout() {
  const supabase = createClient()
  const [loading, setLoading] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [fetching, setFetching] = useState(true)

  // Data States
  const [info, setInfo] = useState<any>({})
  const [values, setValues] = useState<any[]>([])
  const [team, setTeam] = useState<any[]>([])

  // 1. Fetch Data on Load
  useEffect(() => {
    const fetchData = async () => {
      const [infoRes, valuesRes, teamRes] = await Promise.all([
        supabase.from('about_info').select('*').single(),
        supabase.from('core_values').select('*').order('display_order'),
        supabase.from('team_members').select('*').order('display_order')
      ])

      if (infoRes.data) setInfo(infoRes.data)
      if (valuesRes.data) setValues(valuesRes.data)
      if (teamRes.data) setTeam(teamRes.data)
      
      setFetching(false)
    }
    fetchData()
  }, [])

  // --- IMAGE UPLOAD HELPER ---
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, field: string, listType?: 'team', id?: string) => {
    if (!e.target.files || e.target.files.length === 0) return
    
    setUploading(true)
    const file = e.target.files[0]
    const fileExt = file.name.split('.').pop()
    const fileName = `${Math.random()}.${fileExt}`
    const filePath = `${fileName}`

    try {
      // 1. Upload to Supabase Storage
      const { error: uploadError } = await supabase.storage
        .from('images')
        .upload(filePath, file)

      if (uploadError) throw uploadError

      // 2. Get Public URL
      const { data: { publicUrl } } = supabase.storage
        .from('images')
        .getPublicUrl(filePath)

      // 3. Update State with new URL
      if (listType === 'team' && id) {
        // Update a specific team member
        setTeam(prev => prev.map(item => item.id === id ? { ...item, image_url: publicUrl } : item))
      } else {
        // Update general info
        setInfo({ ...info, [field]: publicUrl })
      }
      
      toast.success('Image uploaded successfully!')
    } catch (error) {
      console.error(error)
      toast.error('Error uploading image')
    } finally {
      setUploading(false)
    }
  }

  // --- SAVE HANDLERS ---

  const saveInfo = async () => {
    setLoading(true)
    const { error } = await supabase.from('about_info').update(info).eq('id', info.id)
    if (error) toast.error('Failed to save info')
    else toast.success('General info saved!')
    setLoading(false)
  }

  const saveValues = async () => {
    setLoading(true)
    const updates = values.map(v => 
      supabase.from('core_values').update(v).eq('id', v.id)
    )
    await Promise.all(updates)
    toast.success('Core values updated!')
    setLoading(false)
  }

  const saveTeam = async () => {
    setLoading(true)
    const updates = team.map(t => 
      supabase.from('team_members').update(t).eq('id', t.id)
    )
    await Promise.all(updates)
    toast.success('Team members updated!')
    setLoading(false)
  }

  const updateList = (setList: Function, id: string, field: string, value: string) => {
    setList((prev: any[]) => prev.map(item => item.id === id ? { ...item, [field]: value } : item))
  }

  if (fetching) return <div className="p-8 text-center">Loading...</div>

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-20">
      
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black text-[#111418]">Edit About Us</h1>
          <p className="text-slate-500">Manage your company story, values, and leadership team.</p>
        </div>
      </div>

      <Tabs defaultValue="general" className="w-full">
        
        <TabsList className="grid w-full grid-cols-3 mb-8 h-12">
          <TabsTrigger value="general" className="text-base">General Info</TabsTrigger>
          <TabsTrigger value="values" className="text-base">Core Values</TabsTrigger>
          <TabsTrigger value="team" className="text-base">Leadership Team</TabsTrigger>
        </TabsList>

        {/* TAB 1: GENERAL INFO */}
        <TabsContent value="general" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Vision & Mission</CardTitle>
              <CardDescription>The core statements that define your brand.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label>Hero Title</Label>
                <Input 
                  value={info.hero_title || ''} 
                  onChange={(e) => setInfo({...info, hero_title: e.target.value})} 
                />
              </div>
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label>Our Vision</Label>
                  <Textarea 
                    className="min-h-32"
                    value={info.vision || ''} 
                    onChange={(e) => setInfo({...info, vision: e.target.value})} 
                  />
                </div>
                <div className="space-y-2">
                  <Label>Our Mission</Label>
                  <Textarea 
                    className="min-h-32"
                    value={info.mission || ''} 
                    onChange={(e) => setInfo({...info, mission: e.target.value})} 
                  />
                </div>
              </div>
              
              {/* IMAGE UPLOAD SECTION */}
              <div className="space-y-3">
                  <Label>Hero Image</Label>
                  <div className="flex items-start gap-6">
                    {/* Preview */}
                    <div className="h-32 w-48 bg-slate-100 rounded-lg overflow-hidden border border-slate-200 shrink-0">
                      {info.hero_image ? (
                        <img src={info.hero_image} className="h-full w-full object-cover" alt="Hero Preview" />
                      ) : (
                        <div className="h-full w-full flex items-center justify-center text-slate-400 text-xs">No Image</div>
                      )}
                    </div>
                    {/* Upload Input */}
                    <div className="w-full max-w-sm">
                      <Label htmlFor="hero-upload" className="cursor-pointer">
                        <div className="border-2 border-dashed border-slate-300 rounded-lg p-6 hover:bg-slate-50 transition-colors text-center">
                           <UploadCloud className="h-8 w-8 text-slate-400 mx-auto mb-2" />
                           <span className="text-sm text-slate-600 font-medium">Click to Upload New Image</span>
                           <input 
                             id="hero-upload" 
                             type="file" 
                             accept="image/*" 
                             className="hidden" 
                             onChange={(e) => handleImageUpload(e, 'hero_image')}
                             disabled={uploading}
                           />
                        </div>
                      </Label>
                      {uploading && <p className="text-xs text-blue-500 mt-2 animate-pulse">Uploading...</p>}
                    </div>
                  </div>
              </div>

              <Button onClick={saveInfo} disabled={loading || uploading} className="bg-[#137fec]">
                {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                Save General Info
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* TAB 2: CORE VALUES */}
        <TabsContent value="values" className="space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            {values.map((value, i) => (
              <Card key={value.id}>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base text-slate-500">Value #{i + 1}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label className="text-xs">Title</Label>
                    <Input 
                      value={value.title} 
                      onChange={(e) => updateList(setValues, value.id, 'title', e.target.value)}
                      className="font-bold"
                    />
                  </div>
                  <div>
                    <Label className="text-xs">Description</Label>
                    <Textarea 
                      value={value.description} 
                      onChange={(e) => updateList(setValues, value.id, 'description', e.target.value)}
                      className="min-h-20"
                    />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
          <div className="flex justify-end">
             <Button onClick={saveValues} disabled={loading} className="bg-[#137fec]">
                {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                Save All Values
              </Button>
          </div>
        </TabsContent>

        {/* TAB 3: LEADERSHIP TEAM */}
        <TabsContent value="team" className="space-y-6">
           <div className="grid md:grid-cols-2 gap-6">
            {team.map((member) => (
              <Card key={member.id} className="overflow-hidden">
                <div className="flex flex-col md:flex-row">
                  {/* Image Preview & Upload */}
                  <div className="relative group w-full md:w-32 h-32 bg-slate-100 shrink-0 cursor-pointer">
                    <img src={member.image_url} alt="Member" className="w-full h-full object-cover" />
                    {/* Hover Overlay */}
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <Label htmlFor={`team-upload-${member.id}`} className="cursor-pointer text-white text-xs font-bold text-center p-2">
                        Change Photo
                      </Label>
                    </div>
                    <input 
                      id={`team-upload-${member.id}`}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleImageUpload(e, 'image_url', 'team', member.id)}
                    />
                  </div>
                  
                  {/* Inputs Side */}
                  <CardContent className="p-4 space-y-3 w-full">
                    <Input 
                      placeholder="Name"
                      value={member.name} 
                      onChange={(e) => updateList(setTeam, member.id, 'name', e.target.value)}
                      className="font-bold"
                    />
                    <Input 
                      placeholder="Role (e.g. CEO)"
                      value={member.role} 
                      onChange={(e) => updateList(setTeam, member.id, 'role', e.target.value)}
                      className="text-xs"
                    />
                    <Textarea 
                      placeholder="Short Bio"
                      value={member.bio} 
                      onChange={(e) => updateList(setTeam, member.id, 'bio', e.target.value)}
                      className="text-xs min-h-16"
                    />
                  </CardContent>
                </div>
              </Card>
            ))}
          </div>
          <div className="flex justify-end">
             <Button onClick={saveTeam} disabled={loading || uploading} className="bg-[#137fec]">
                {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                Save Team Updates
              </Button>
          </div>
        </TabsContent>

      </Tabs>
    </div>
  )
}