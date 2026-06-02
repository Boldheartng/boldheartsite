'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/utils/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Plus, Trash2, Save, GripVertical, Columns } from 'lucide-react'
import { toast } from 'sonner'

export default function FooterManager() {
  const supabase = createClient()
  const [links, setLinks] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  // Fetch Links
  const fetchLinks = async () => {
    setLoading(true)
    const { data } = await supabase.from('footer_links').select('*').order('section').order('sort_order')
    if (data) setLinks(data)
    setLoading(false)
  }

  useEffect(() => { fetchLinks() }, [])

  // Add New Link
  const handleAdd = async () => {
    const { data } = await supabase.from('footer_links').insert({
        section: 'Company',
        label: 'New Link',
        path: '/',
        sort_order: links.length + 1
    }).select().single()

    if (data) setLinks([...links, data])
  }

  // Update Local State
  const handleChange = (id: string, field: string, value: any) => {
    setLinks(prev => prev.map(l => l.id === id ? { ...l, [field]: value } : l))
  }

  // Save to DB
  const handleSave = async (id: string) => {
    const item = links.find(l => l.id === id)
    if (!item) return
    const { error } = await supabase.from('footer_links').update({
        section: item.section,
        label: item.label,
        path: item.path,
        sort_order: item.sort_order
    }).eq('id', id)

    if (error) toast.error("Failed to save")
    else toast.success("Link updated!")
  }

  // Delete
  const handleDelete = async (id: string) => {
    if (!confirm("Delete this link?")) return
    await supabase.from('footer_links').delete().eq('id', id)
    setLinks(prev => prev.filter(l => l.id !== id))
    toast.success("Deleted")
  }

  return (
    <div className="max-w-4xl mx-auto p-8 space-y-8 font-sans pb-20">
      <div className="flex justify-between items-center border-b pb-6">
        <div>
           <h1 className="text-3xl font-black text-[#111418]">Footer Manager</h1>
           <p className="text-slate-500">Organize your footer columns and links.</p>
        </div>
        <Button onClick={handleAdd} className="bg-[#137fec] hover:bg-blue-600 shadow-lg shadow-blue-200">
           <Plus className="mr-2 h-4 w-4" /> Add Footer Link
        </Button>
      </div>

      <div className="grid gap-4">
         {links.map((link) => (
            <Card key={link.id} className="p-4 flex flex-col md:flex-row gap-4 items-center bg-white shadow-sm hover:border-blue-300 transition-all">
                <div className="p-2 text-slate-300"><GripVertical className="h-5 w-5" /></div>
                
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 flex-1 w-full">
                    {/* Section (Column) */}
                    <div className="space-y-1">
                        <Label className="text-[10px] font-bold uppercase text-slate-400">Section Header</Label>
                        <div className="relative">
                            <Columns className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
                            <Input 
                                value={link.section} 
                                onChange={(e) => handleChange(link.id, 'section', e.target.value)} 
                                className="pl-9 font-bold h-10 bg-slate-50"
                                placeholder="e.g. Company"
                            />
                        </div>
                    </div>

                    {/* Label */}
                    <div className="space-y-1">
                        <Label className="text-[10px] font-bold uppercase text-slate-400">Link Label</Label>
                        <Input 
                            value={link.label} 
                            onChange={(e) => handleChange(link.id, 'label', e.target.value)} 
                            className="font-medium h-10"
                        />
                    </div>

                    {/* Path */}
                    <div className="space-y-1">
                        <Label className="text-[10px] font-bold uppercase text-slate-400">Destination</Label>
                        <Input 
                            value={link.path} 
                            onChange={(e) => handleChange(link.id, 'path', e.target.value)} 
                            className="font-mono text-xs h-10"
                        />
                    </div>
                     
                    {/* Order */}
                    <div className="space-y-1">
                        <Label className="text-[10px] font-bold uppercase text-slate-400">Order</Label>
                        <Input 
                            type="number"
                            value={link.sort_order} 
                            onChange={(e) => handleChange(link.id, 'sort_order', parseInt(e.target.value))} 
                            className="h-10"
                        />
                    </div>
                </div>

                <div className="flex gap-2">
                    <Button size="sm" onClick={() => handleSave(link.id)} className="bg-green-600 hover:bg-green-700 text-white h-10 w-10 p-0 rounded-full">
                        <Save className="h-4 w-4" />
                    </Button>
                    <Button size="sm" variant="destructive" onClick={() => handleDelete(link.id)} className="h-10 w-10 p-0 rounded-full bg-red-100 text-red-600 hover:bg-red-200 border-none shadow-none">
                        <Trash2 className="h-4 w-4" />
                    </Button>
                </div>
            </Card>
         ))}
      </div>
    </div>
  )
}