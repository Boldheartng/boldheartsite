'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/utils/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Loader2, Save, Globe, Mail, Phone, MapPin, Facebook, Instagram } from 'lucide-react'
import { toast } from 'sonner'

export default function AdminSettings() {
  const supabase = createClient()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  
  const [formData, setFormData] = useState({
    id: '',
    site_name: '',
    contact_email: '',
    contact_phone: '',
    address: '',
    facebook_link: '',
    instagram_link: ''
  })

  useEffect(() => {
    async function fetchSettings() {
      const { data } = await supabase.from('site_settings').select('*').single()
      if (data) setFormData(data)
      setLoading(false)
    }
    fetchSettings()
  }, [])

  const handleSave = async () => {
    setSaving(true)
    const { error } = await supabase
      .from('site_settings')
      .update({
        site_name: formData.site_name,
        contact_email: formData.contact_email,
        contact_phone: formData.contact_phone,
        address: formData.address,
        facebook_link: formData.facebook_link,
        instagram_link: formData.instagram_link
      })
      .eq('id', formData.id)

    setSaving(false)
    if (error) toast.error('Failed to save settings')
    else toast.success('Settings updated successfully!')
  }

  if (loading) return <div className="p-20 text-center"><Loader2 className="h-8 w-8 animate-spin mx-auto text-blue-500"/></div>

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-20">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black text-[#111418]">Settings</h1>
          <p className="text-slate-500">Manage global site configuration and contact info.</p>
        </div>
        <Button onClick={handleSave} disabled={saving} className="bg-[#137fec] font-bold">
          {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
          Save Changes
        </Button>
      </div>

      <div className="grid gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Globe className="h-5 w-5 text-slate-400"/> General Information</CardTitle>
            <CardDescription>This information appears in the browser tab and footer.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Website Name</Label>
              {/* FIX: Added || '' to prevent null error */}
              <Input value={formData.site_name || ''} onChange={e => setFormData({...formData, site_name: e.target.value})} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Phone className="h-5 w-5 text-slate-400"/> Contact Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Contact Email</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                  <Input className="pl-10" value={formData.contact_email || ''} onChange={e => setFormData({...formData, contact_email: e.target.value})} />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Phone Number</Label>
                <div className="relative">
                  <Phone className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                  <Input className="pl-10" value={formData.contact_phone || ''} onChange={e => setFormData({...formData, contact_phone: e.target.value})} />
                </div>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Physical Address</Label>
              <div className="relative">
                <MapPin className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <Input className="pl-10" value={formData.address || ''} onChange={e => setFormData({...formData, address: e.target.value})} />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Facebook className="h-5 w-5 text-slate-400"/> Social Media</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Facebook Link</Label>
              <Input placeholder="https://facebook.com/..." value={formData.facebook_link || ''} onChange={e => setFormData({...formData, facebook_link: e.target.value})} />
            </div>
            <div className="space-y-2">
              <Label>Instagram Link</Label>
              <Input placeholder="https://instagram.com/..." value={formData.instagram_link || ''} onChange={e => setFormData({...formData, instagram_link: e.target.value})} />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}