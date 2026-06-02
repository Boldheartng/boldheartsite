'use client'

import { useState, useEffect, useRef } from 'react'
import { createClient } from '@/utils/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from "@/components/ui/badge"
import { 
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter 
} from "@/components/ui/dialog"
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Checkbox } from "@/components/ui/checkbox"
import { 
  Loader2, Plus, Pencil, Trash2, Search, RefreshCw, 
  Eye, Bold, Italic, List, Type, Globe, Calendar, Filter
} from 'lucide-react'
import { toast } from 'sonner'
import Link from 'next/link'

// --- 1. EDITOR COMPONENT (Fixed Tailwind Error) ---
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
    if (tag === 'ul') newText = `${before}\n<ul>\n  <li>${selection || 'List item'}</li>\n</ul>\n${after}`
    else if (tag === 'h2') newText = `${before}<h2>${selection || 'Heading'}</h2>${after}`
    else newText = `${before}<${tag}>${selection}</${tag}>${after}`
    onChange(newText)
    textarea.focus()
  }

  return (
    <div className="border border-slate-200 rounded-xl overflow-hidden bg-white focus-within:ring-2 focus-within:ring-blue-100 transition-all">
      <div className="flex gap-1 p-2 bg-slate-50 border-b border-slate-100">
        <Button type="button" variant="ghost" size="sm" onClick={() => insertTag('b')} className="h-8 w-8 p-0"><Bold className="h-4 w-4"/></Button>
        <Button type="button" variant="ghost" size="sm" onClick={() => insertTag('i')} className="h-8 w-8 p-0"><Italic className="h-4 w-4"/></Button>
        <Button type="button" variant="ghost" size="sm" onClick={() => insertTag('h2')} className="h-8 w-8 p-0"><Type className="h-4 w-4"/></Button>
        <Button type="button" variant="ghost" size="sm" onClick={() => insertTag('ul')} className="h-8 w-8 p-0"><List className="h-4 w-4"/></Button>
      </div>
      <textarea
        ref={textareaRef}
        // FIXED: Changed h-[400px] to h-100 as requested
        className="w-full h-100 p-4 text-sm font-mono focus:outline-none resize-none text-slate-600 leading-relaxed"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="HTML content here..."
      />
    </div>
  )
}

export default function PageManager() {
  const supabase = createClient()
  const [pages, setPages] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [isOpen, setIsOpen] = useState(false)
  
  // Filters & Search
  const [activeTab, setActiveTab] = useState('ALL')
  const [searchQuery, setSearchQuery] = useState('')

  // Editor State
  const [formData, setFormData] = useState({ id: '', title: '', slug: '', content: '', meta_description: '', is_published: false })

  const fetchPages = async () => {
    setLoading(true)
    const { data, error } = await supabase.from('pages').select('*').order('updated_at', { ascending: false })
    if (data) setPages(data)
    setLoading(false)
  }

  useEffect(() => { fetchPages() }, [])

  // --- FILTER LOGIC ---
  const filteredPages = pages.filter(page => {
    const matchesSearch = page.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          page.slug.toLowerCase().includes(searchQuery.toLowerCase())
    
    let matchesTab = true
    if (activeTab === 'PUBLISHED') matchesTab = page.is_published === true
    if (activeTab === 'DRAFT') matchesTab = page.is_published === false
    
    return matchesSearch && matchesTab
  })

  // --- CRUD HANDLERS ---
  const handleSave = async () => {
    const { id, ...payload } = formData
    if (!payload.slug || !payload.title) return toast.error("Title and Slug required")
    
    // Auto-fix slug format
    payload.slug = payload.slug.toLowerCase().replace(/[^a-z0-9-]/g, '-')

    const query = id 
      ? supabase.from('pages').update({ ...payload, updated_at: new Date() }).eq('id', id)
      : supabase.from('pages').insert(payload)
      
    const { error } = await query
    if (error) toast.error(error.message)
    else { toast.success("Page saved!"); setIsOpen(false); fetchPages(); }
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure? This cannot be undone.")) return
    await supabase.from('pages').delete().eq('id', id)
    fetchPages()
    toast.success("Page deleted")
  }

  return (
    <div className="max-w-350 mx-auto p-6 md:p-8 space-y-8 font-sans pb-20">
      
      {/* --- HEADER --- */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
           <h1 className="text-3xl font-black text-[#111418]">Page Manager</h1>
           <p className="text-slate-500 font-medium mt-1">Manage your website content pages.</p>
        </div>
        <div className="flex gap-3">
            <Button variant="outline" onClick={fetchPages} className="bg-white border-slate-200 hover:bg-slate-50 font-bold text-slate-600">
                <RefreshCw className={`mr-2 h-4 w-4 ${loading ? 'animate-spin' : ''}`} /> Refresh
            </Button>
            <Button onClick={() => { setFormData({ id: '', title: '', slug: '', content: '', meta_description: '', is_published: false }); setIsOpen(true); }} className="bg-[#10B981] hover:bg-green-600 text-white font-bold shadow-lg shadow-green-200">
                <Plus className="mr-2 h-4 w-4" /> New Page
            </Button>
        </div>
      </div>

      {/* --- FILTERS BAR (Replicating Screenshot Design) --- */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200 space-y-4">
         <div className="flex flex-col lg:flex-row gap-4 items-center justify-between">
            
            {/* TABS */}
            <div className="flex p-1 bg-slate-100 rounded-lg shrink-0">
               {['ALL', 'PUBLISHED', 'DRAFT'].map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`px-4 py-2 text-xs font-black rounded-md transition-all ${
                        activeTab === tab 
                        ? 'bg-[#137fec] text-white shadow-sm' 
                        : 'text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    {tab}
                  </button>
               ))}
            </div>

            {/* DATE & SEARCH */}
            <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
               <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">FROM:</span>
                  <input type="date" className="bg-transparent border-none text-xs font-bold text-slate-700 focus:ring-0 p-0" />
                  <div className="w-px h-4 bg-slate-300 mx-1"></div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase">TO:</span>
                  <input type="date" className="bg-transparent border-none text-xs font-bold text-slate-700 focus:ring-0 p-0" />
               </div>
            </div>
         </div>

         {/* FULL WIDTH SEARCH */}
         <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
            <input 
              className="w-full pl-10 h-10 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-300 transition-all placeholder:text-slate-400"
              placeholder="Search by page title or slug..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
         </div>
      </div>

      {/* --- TABLE SECTION --- */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        {loading ? (
             <div className="p-20 text-center"><Loader2 className="h-8 w-8 animate-spin mx-auto text-blue-500"/></div>
        ) : filteredPages.length === 0 ? (
             <div className="p-20 text-center text-slate-400">No pages found matching your filters.</div>
        ) : (
            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-slate-50 border-b border-slate-100">
                            <th className="py-4 px-6 text-[10px] font-black text-slate-400 uppercase tracking-wider">Last Updated</th>
                            <th className="py-4 px-6 text-[10px] font-black text-slate-400 uppercase tracking-wider">Page Title</th>
                            <th className="py-4 px-6 text-[10px] font-black text-slate-400 uppercase tracking-wider">URL Slug</th>
                            <th className="py-4 px-6 text-[10px] font-black text-slate-400 uppercase tracking-wider">Status</th>
                            <th className="py-4 px-6 text-[10px] font-black text-slate-400 uppercase tracking-wider text-right">View</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {filteredPages.map((page) => (
                            <tr key={page.id} className="hover:bg-blue-50/50 transition-colors group">
                                <td className="py-4 px-6">
                                    <div className="text-xs font-bold text-slate-500">
                                        {new Date(page.updated_at || page.created_at).toLocaleDateString()}
                                    </div>
                                    <div className="text-[10px] text-slate-400">
                                        {new Date(page.updated_at || page.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                    </div>
                                </td>
                                <td className="py-4 px-6">
                                    <div className="font-bold text-sm text-[#111418]">{page.title}</div>
                                    <div className="text-xs text-slate-400 line-clamp-1 max-w-50 mt-0.5">{page.meta_description || 'No description'}</div>
                                </td>
                                <td className="py-4 px-6">
                                    <div className="flex items-center gap-2 text-xs font-medium text-slate-500 bg-slate-100 px-2 py-1 rounded w-fit">
                                        <Globe className="h-3 w-3" /> /{page.slug}
                                    </div>
                                </td>
                                <td className="py-4 px-6">
                                    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wide ${
                                        page.is_published 
                                        ? 'bg-green-100 text-green-700' 
                                        : 'bg-yellow-100 text-yellow-700'
                                    }`}>
                                        {page.is_published ? 'Published' : 'Draft'}
                                    </span>
                                </td>
                                <td className="py-4 px-6 text-right">
                                    <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <Link href={`/${page.slug}`} target="_blank">
                                            <Button size="sm" variant="ghost" className="h-8 w-8 p-0 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-full">
                                                <Eye className="h-4 w-4" />
                                            </Button>
                                        </Link>
                                        <Button size="sm" variant="ghost" className="h-8 w-8 p-0 text-slate-400 hover:text-green-600 hover:bg-green-50 rounded-full" onClick={() => { setFormData(page); setIsOpen(true); }}>
                                            <Pencil className="h-4 w-4" />
                                        </Button>
                                        <Button size="sm" variant="ghost" className="h-8 w-8 p-0 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-full" onClick={() => handleDelete(page.id)}>
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        )}
      </div>

      {/* --- EDITOR MODAL --- */}
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl">
           <DialogHeader>
              <DialogTitle className="text-2xl font-black text-[#111418]">
                  {formData.id ? 'Edit Page' : 'Create New Page'}
              </DialogTitle>
           </DialogHeader>
           
           <div className="space-y-6 py-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 <div className="space-y-2">
                    <Label className="text-xs font-bold uppercase text-slate-500">Page Title</Label>
                    <Input 
                        value={formData.title} 
                        onChange={e => setFormData({...formData, title: e.target.value})} 
                        className="h-11 font-bold"
                        placeholder="e.g. Terms of Service"
                    />
                 </div>
                 <div className="space-y-2">
                    <Label className="text-xs font-bold uppercase text-slate-500">URL Slug</Label>
                    <Input 
                        value={formData.slug} 
                        onChange={e => setFormData({...formData, slug: e.target.value})} 
                        className="h-11 font-mono text-sm bg-slate-50"
                        placeholder="e.g. terms-of-service"
                    />
                 </div>
              </div>

              <div className="space-y-2">
                 <Label className="text-xs font-bold uppercase text-slate-500">SEO Description</Label>
                 <Textarea 
                    className="h-20 resize-none" 
                    value={formData.meta_description} 
                    onChange={e => setFormData({...formData, meta_description: e.target.value})} 
                    placeholder="Brief description for search engines..."
                 />
              </div>

              <div className="space-y-2">
                 <div className="flex justify-between items-center">
                    <Label className="text-xs font-bold uppercase text-slate-500">Page Content</Label>
                    <span className="text-[10px] bg-blue-50 text-blue-600 px-2 py-1 rounded font-bold uppercase">HTML Editor</span>
                 </div>
                 <SimpleEditor value={formData.content} onChange={val => setFormData({...formData, content: val})} />
              </div>

              <div className="bg-slate-50 p-4 rounded-xl flex items-center gap-3 border border-slate-100">
                 <Checkbox 
                    id="pub" 
                    checked={formData.is_published} 
                    onCheckedChange={c => setFormData({...formData, is_published: !!c})} 
                 />
                 <Label htmlFor="pub" className="font-bold text-slate-700 cursor-pointer">Publish this page immediately</Label>
              </div>
           </div>

           <DialogFooter>
              <Button variant="ghost" onClick={() => setIsOpen(false)}>Cancel</Button>
              <Button onClick={handleSave} className="bg-[#137fec] font-bold px-8">Save Page</Button>
           </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}