'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/utils/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'
import { Badge } from "@/components/ui/badge"
import { Label } from '@/components/ui/label'
import { 
  Loader2, Plus, Trash2, Save, GripVertical, Sparkles, Link as LinkIcon
} from 'lucide-react'
import { toast } from 'sonner'

export default function MenuManager() {
  const supabase = createClient()
  const [menus, setMenus] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  // Fetch Menus
  const fetchMenus = async () => {
    setLoading(true)
    const { data } = await supabase.from('site_menus').select('*').order('sort_order', { ascending: true })
    if (data) setMenus(data)
    setLoading(false)
  }

  useEffect(() => { fetchMenus() }, [])

  // Add New Item
  const handleAdd = async () => {
    const newOrder = menus.length > 0 ? Math.max(...menus.map(m => m.sort_order)) + 1 : 1
    const { data, error } = await supabase.from('site_menus').insert({
        label: 'New Link',
        path: '/',
        type: 'link',
        sort_order: newOrder
    }).select().single()

    if (data) setMenus([...menus, data])
  }

  // Update Item (Local State)
  const handleChange = (id: string, field: string, value: any) => {
    setMenus(prev => prev.map(m => m.id === id ? { ...m, [field]: value } : m))
  }

  // Save Changes to DB
  const handleSave = async (id: string) => {
    const item = menus.find(m => m.id === id)
    if (!item) return
    const { error } = await supabase.from('site_menus').update({
        label: item.label,
        path: item.path,
        type: item.type,
        sort_order: item.sort_order
    }).eq('id', id)

    if (error) toast.error("Failed to save")
    else toast.success("Menu updated!")
  }

  // Delete Item
  const handleDelete = async (id: string) => {
    if (!confirm("Delete this menu item?")) return
    await supabase.from('site_menus').delete().eq('id', id)
    setMenus(prev => prev.filter(m => m.id !== id))
    toast.success("Deleted")
  }

  return (
    <div className="max-w-4xl mx-auto p-8 space-y-8 font-sans pb-20">
      <div className="flex justify-between items-center border-b pb-6">
        <div>
           <h1 className="text-3xl font-black text-[#111418]">Header Navigation</h1>
           <p className="text-slate-500">Manage the links and dropdowns on your main website header.</p>
        </div>
        <Button onClick={handleAdd} className="bg-[#137fec] hover:bg-blue-600 shadow-lg shadow-blue-200">
           <Plus className="mr-2 h-4 w-4" /> Add Menu Item
        </Button>
      </div>

      <div className="space-y-4">
         {menus.map((menu) => (
            <Card key={menu.id} className="p-4 flex flex-col md:flex-row gap-4 items-start md:items-center bg-white shadow-sm border-slate-200 hover:border-blue-300 transition-all group">
                <div className="p-2 text-slate-300 cursor-move"><GripVertical className="h-5 w-5" /></div>
                
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 flex-1 w-full">
                    {/* Label */}
                    <div className="space-y-1">
                        <Label className="text-[10px] font-bold uppercase text-slate-400">Label</Label>
                        <Input 
                            value={menu.label} 
                            onChange={(e) => handleChange(menu.id, 'label', e.target.value)} 
                            className="font-bold h-10"
                        />
                    </div>

                    {/* Path */}
                    <div className="space-y-1">
                        <Label className="text-[10px] font-bold uppercase text-slate-400">Destination URL</Label>
                        <Input 
                            value={menu.path} 
                            onChange={(e) => handleChange(menu.id, 'path', e.target.value)} 
                            className="font-mono text-xs bg-slate-50 h-10"
                        />
                    </div>

                    {/* Type Selector */}
                    <div className="space-y-1">
                        <Label className="text-[10px] font-bold uppercase text-slate-400">Type</Label>
                        <select 
                            value={menu.type} 
                            onChange={(e) => handleChange(menu.id, 'type', e.target.value)}
                            className="w-full h-10 rounded-md border border-slate-200 bg-white text-sm font-medium px-2 focus:ring-2 focus:ring-blue-100 outline-none"
                        >
                            <option value="link">Simple Link</option>
                            <option value="training_smart">⚡ Smart Training Dropdown</option>
                            <option value="pages_smart">⚡ Smart Company Dropdown</option>
                        </select>
                    </div>

                    {/* Order */}
                    <div className="space-y-1">
                        <Label className="text-[10px] font-bold uppercase text-slate-400">Sort Order</Label>
                        <Input 
                            type="number"
                            value={menu.sort_order} 
                            onChange={(e) => handleChange(menu.id, 'sort_order', parseInt(e.target.value))} 
                            className="h-10"
                        />
                    </div>
                </div>

                {/* Actions */}
                <div className="flex gap-2 pt-6 md:pt-0">
                    <Button size="sm" onClick={() => handleSave(menu.id)} className="bg-green-600 hover:bg-green-700 text-white h-10 w-10 p-0 rounded-full">
                        <Save className="h-4 w-4" />
                    </Button>
                    <Button size="sm" variant="destructive" onClick={() => handleDelete(menu.id)} className="h-10 w-10 p-0 rounded-full bg-red-100 text-red-600 hover:bg-red-200 border-none shadow-none">
                        <Trash2 className="h-4 w-4" />
                    </Button>
                </div>
            </Card>
         ))}
      </div>

      <div className="bg-blue-50 p-6 rounded-2xl border border-blue-100 text-sm text-blue-800">
         <h4 className="font-bold flex items-center gap-2 mb-2"><Sparkles className="h-4 w-4" /> Pro Tip: Smart Menus</h4>
         <p>Select <strong>"Smart Training Dropdown"</strong> to automatically show your active Training Categories.</p>
         <p className="mt-1">Select <strong>"Smart Company Dropdown"</strong> to automatically show your published Dynamic Pages.</p>
      </div>
    </div>
  )
}