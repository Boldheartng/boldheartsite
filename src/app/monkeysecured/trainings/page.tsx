'use client'

import { useState, useEffect, useRef } from 'react'
import { createClient } from '@/utils/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { 
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow 
} from '@/components/ui/table'
import { 
  Dialog, DialogContent, DialogHeader, DialogTitle
} from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { 
  Plus, Search, Pencil, Trash2, X, ArrowLeft, LayoutDashboard, Loader2, UploadCloud, 
  Bold, Italic, List, Type, EyeOff
} from 'lucide-react'
import Link from 'next/link'
import { toast } from 'sonner' 

// --- CUSTOM COMPONENTS ---

// 1. Simple Toggle Switch
const Toggle = ({ checked, onCheckedChange, label }: { checked: boolean; onCheckedChange: (c: boolean) => void, label?: string }) => (
  <div className="flex items-center gap-3">
      {label && <Label className="font-bold text-sm text-slate-700">{label}</Label>}
      <button 
        type="button"
        onClick={() => onCheckedChange(!checked)}
        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-[#137fec] focus:ring-offset-2 ${checked ? 'bg-[#137fec]' : 'bg-slate-200'}`}
      >
        <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${checked ? 'translate-x-6' : 'translate-x-1'}`} />
      </button>
  </div>
)

// 2. Simple Rich Text Editor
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
    if (tag === 'ul') {
        newText = `${before}\n<ul>\n  <li>${selection || 'List item'}</li>\n</ul>\n${after}`
    } else {
        newText = `${before}<${tag}>${selection}</${tag}>${after}`
    }
    
    onChange(newText)
    textarea.focus()
  }

  return (
    <div className="border border-slate-200 rounded-xl overflow-hidden bg-white focus-within:ring-2 focus-within:ring-blue-100 transition-all">
      <div className="flex gap-1 p-2 bg-slate-50 border-b border-slate-100">
        <Button type="button" variant="ghost" size="sm" onClick={() => insertTag('b')} className="h-8 w-8 p-0 hover:bg-white hover:shadow-sm"><Bold className="h-4 w-4" /></Button>
        <Button type="button" variant="ghost" size="sm" onClick={() => insertTag('i')} className="h-8 w-8 p-0 hover:bg-white hover:shadow-sm"><Italic className="h-4 w-4" /></Button>
        <Button type="button" variant="ghost" size="sm" onClick={() => insertTag('p')} className="h-8 w-8 p-0 hover:bg-white hover:shadow-sm"><Type className="h-4 w-4" /></Button>
        <Button type="button" variant="ghost" size="sm" onClick={() => insertTag('ul')} className="h-8 w-8 p-0 hover:bg-white hover:shadow-sm"><List className="h-4 w-4" /></Button>
      </div>
      <textarea
        ref={textareaRef}
        className="w-full h-48 p-4 text-sm font-mono focus:outline-none resize-none text-slate-600"
        value={value || ''}
        onChange={(e) => onChange(e.target.value)}
        placeholder="<p>Type your description here...</p>"
      />
    </div>
  )
}

// --- MAIN PAGE COMPONENT ---

export default function AdminTrainingManager() {
  const supabase = createClient()
  
  // --- STATE ---
  const [trainings, setTrainings] = useState<any[]>([])
  const [categories, setCategories] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [search, setSearch] = useState('')
  const [isEditing, setIsEditing] = useState(false)
  const [isOpen, setIsOpen] = useState(false)

  // Form State
  const [formData, setFormData] = useState<any>({
    id: '', title: '', slug: '', summary: '', long_description: '',
    category_id: '', icon_name: 'BookOpen', duration: '1 Day', image_url: '',
    is_active: true, // NEW FIELD
    show_long_description: true, show_curriculum: false, 
    show_learning_outcomes: false, show_instructor: false,
    curriculum: [], learning_outcomes: [],
    registration_button_text: '', registration_button_link: ''
  })

  // --- FETCH DATA ---
  const fetchData = async () => {
    setLoading(true)
    const { data: cats } = await supabase.from('activity_categories').select('*').order('name')
    if (cats) setCategories(cats)

    const { data: trains } = await supabase
      .from('trainings')
      .select('*, activity_categories(name)')
      .order('created_at', { ascending: false })
    
    if (trains) setTrainings(trains)
    setLoading(false)
  }

  useEffect(() => { fetchData() }, [])

  // --- HANDLERS ---
  const handleEdit = (course: any) => {
    setFormData({
      ...course,
      title: course.title || '',
      slug: course.slug || '',
      summary: course.summary || '',
      duration: course.duration || '',
      image_url: course.image_url || '',
      long_description: course.long_description || '',
      registration_button_text: course.registration_button_text || '',
      registration_button_link: course.registration_button_link || '',
      category_id: course.category_id || '',
      curriculum: course.curriculum || [],
      learning_outcomes: course.learning_outcomes || [],
      is_active: course.is_active === false ? false : true // Handle older rows that might be null
    })
    setIsEditing(true)
    setIsOpen(true)
  }

  const handleCreate = () => {
    setFormData({
      id: '', title: '', slug: '', summary: '', long_description: '',
      category_id: categories.length > 0 ? categories[0].id : '', icon_name: 'BookOpen', duration: '1 Day',
      image_url: '', is_active: true, show_long_description: true, show_curriculum: false, 
      show_learning_outcomes: false, show_instructor: false,
      curriculum: [], learning_outcomes: [],
      registration_button_text: '', registration_button_link: ''
    })
    setIsEditing(false)
    setIsOpen(true)
  }

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Are you sure you want to delete "${title}"? If users are enrolled, this will fail. Consider hiding it instead.`)) return
    
    const { error } = await supabase.from('trainings').delete().eq('id', id)
    if (!error) {
      toast.success('Program deleted')
      fetchData()
    } else {
        toast.error('Failed to delete program. It may have linked events or users. Please use the "Visible" toggle to hide it instead.')
    }
  }

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return
    setUploading(true)
    const file = e.target.files[0]
    const fileExt = file.name.split('.').pop()
    const fileName = `training-${Date.now()}.${fileExt}`

    try {
      const { error: uploadError } = await supabase.storage.from('images').upload(fileName, file)
      if (uploadError) throw uploadError
      
      const { data } = supabase.storage.from('images').getPublicUrl(fileName)
      setFormData({ ...formData, image_url: data.publicUrl })
      toast.success('Image uploaded successfully')
    } catch (error) {
      console.error('Upload error:', error)
      toast.error('Error uploading image')
    } finally {
      setUploading(false)
    }
  }

  const handleSave = async () => {
    if (!formData.title || !formData.slug) return toast.error('Title and Slug are required')
    
    setSaving(true)
    const payload = { ...formData }
    delete payload.activity_categories // Don't send joined data back

    if (payload.category_id === '') {
        payload.category_id = null;
    }

    let error
    if (isEditing) {
      const { error: err } = await supabase.from('trainings').update(payload).eq('id', formData.id)
      error = err
    } else {
        const { id, ...newPayload } = payload
        const { error: err } = await supabase.from('trainings').insert([newPayload])
        error = err
    }

    if (!error) {
      toast.success(isEditing ? 'Program updated!' : 'Program created!')
      setIsOpen(false)
      fetchData()
    } else {
      toast.error('Error saving program: ' + error.message)
    }
    setSaving(false)
  }

  // --- DYNAMIC FIELD HANDLERS ---
  const addModule = () => setFormData({ ...formData, curriculum: [...formData.curriculum, { title: '', desc: '' }] })
  const updateModule = (index: number, field: string, value: string) => {
    const newCurr = [...formData.curriculum]; newCurr[index][field] = value; setFormData({ ...formData, curriculum: newCurr })
  }
  const removeModule = (index: number) => setFormData({ ...formData, curriculum: formData.curriculum.filter((_: any, i: number) => i !== index) })

  const addOutcome = () => setFormData({ ...formData, learning_outcomes: [...formData.learning_outcomes, ""] })
  const updateOutcome = (index: number, value: string) => {
    const newOut = [...formData.learning_outcomes]; newOut[index] = value; setFormData({ ...formData, learning_outcomes: newOut })
  }
  const removeOutcome = (index: number) => setFormData({ ...formData, learning_outcomes: formData.learning_outcomes.filter((_: any, i: number) => i !== index) })

  const filteredList = trainings.filter(t => t.title.toLowerCase().includes(search.toLowerCase()))

  return (
    <div className="p-8 max-w-7xl mx-auto min-h-screen bg-slate-50/50">
      
      {/* HEADER & NAV */}
      <div className="mb-8">
        <Link href="/monkeysecured" className="inline-flex items-center text-sm text-slate-500 hover:text-[#137fec] mb-4 transition-colors">
            <ArrowLeft className="mr-2 h-4 w-4" /> Back to Dashboard
        </Link>
        <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
                <div className="h-12 w-12 bg-blue-100 rounded-xl flex items-center justify-center text-[#137fec]">
                    <LayoutDashboard className="h-6 w-6" />
                </div>
                <div>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight">Training Catalog</h1>
                    <p className="text-slate-500 font-medium">Manage your {trainings.length} certification programs</p>
                </div>
            </div>
            <Button onClick={handleCreate} className="bg-[#137fec] hover:bg-blue-700 h-11 px-6 rounded-xl font-bold shadow-lg shadow-blue-200">
                <Plus className="mr-2 h-4 w-4" /> Add New Program
            </Button>
        </div>
      </div>

      <div className="relative mb-6">
        <Search className="absolute left-4 top-3.5 h-5 w-5 text-slate-400" />
        <Input 
          placeholder="Search programs by title..." 
          className="pl-12 h-12 bg-white border-slate-200 rounded-xl shadow-sm text-base"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      {/* DATA TABLE */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <Table>
          <TableHeader className="bg-slate-50/80">
            <TableRow>
              <TableHead className="w-[40%] pl-6">Program Title</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right pr-6">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
               <TableRow><TableCell colSpan={4} className="h-32 text-center text-slate-400">Loading catalog...</TableCell></TableRow>
            ) : filteredList.map((t) => (
              <TableRow key={t.id} className={`hover:bg-slate-50/50 transition-colors ${t.is_active === false ? 'bg-slate-50 opacity-60' : ''}`}>
                <TableCell className="font-bold text-slate-700 pl-6 py-4">
                    <div className="flex items-center gap-2">
                        {t.is_active === false && <EyeOff className="h-4 w-4 text-slate-400" />}
                        <span className={t.is_active === false ? 'line-through decoration-slate-300' : ''}>{t.title}</span>
                    </div>
                    <div className="text-[10px] text-slate-400 font-normal uppercase tracking-wider mt-1">{t.slug}</div>
                </TableCell>
                <TableCell>
                  <Badge variant="outline" className="bg-white border-slate-200 text-slate-600">
                    {t.activity_categories?.name || 'Uncategorized'}
                  </Badge>
                </TableCell>
                <TableCell>
                   <div className="flex gap-2">
                       {t.is_active ? (
                           <Badge variant="secondary" className="bg-green-50 text-green-700 border-green-100">Live</Badge>
                       ) : (
                           <Badge variant="secondary" className="bg-slate-200 text-slate-500">Hidden</Badge>
                       )}
                   </div>
                </TableCell>
                <TableCell className="text-right pr-6 space-x-1">
                  <Button variant="ghost" size="sm" onClick={() => handleEdit(t)} className="hover:bg-blue-50 hover:text-blue-600">
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => handleDelete(t.id, t.title)} className="hover:bg-red-50 hover:text-red-600">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* EDIT/CREATE DIALOG */}
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto rounded-[2rem]">
          <DialogHeader className="mb-4">
            <DialogTitle className="text-2xl font-black">{isEditing ? 'Edit Program' : 'Create New Program'}</DialogTitle>
          </DialogHeader>
          
          <div className="grid gap-8 py-2">
            
            {/* VISIBILITY TOGGLE */}
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
                <Toggle 
                    label="Visible on Website?" 
                    checked={formData.is_active} 
                    onCheckedChange={(c) => setFormData({...formData, is_active: c})} 
                />
                <p className="text-xs text-slate-500 mt-2">Turn this off instead of deleting if users have already interacted with this training.</p>
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div className="col-span-2 md:col-span-1 space-y-2">
                 <Label className="text-xs font-bold uppercase text-slate-400 tracking-wider">Program Title</Label>
                 <Input 
                   className="h-11 rounded-xl" 
                   value={formData.title || ''} 
                   onChange={e => {
                     const title = e.target.value; 
                     const slug = !isEditing ? title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '') : formData.slug;
                     setFormData({...formData, title, slug})
                   }} 
                 />
              </div>
              <div className="col-span-2 md:col-span-1 space-y-2">
                 <Label className="text-xs font-bold uppercase text-slate-400 tracking-wider">Slug (URL)</Label>
                 <Input className="h-11 rounded-xl font-mono text-sm" value={formData.slug || ''} onChange={e => setFormData({...formData, slug: e.target.value})} />
              </div>
              <div className="col-span-2 md:col-span-1 space-y-2">
                 <Label className="text-xs font-bold uppercase text-slate-400 tracking-wider">Category</Label>
                 <select 
                    className="w-full h-11 border rounded-xl px-3 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-100"
                    value={formData.category_id || ''}
                    onChange={e => setFormData({...formData, category_id: e.target.value})}
                 >
                    <option value="">Select a category...</option>
                    {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                 </select>
              </div>
              <div className="col-span-2 md:col-span-1 space-y-2">
                 <Label className="text-xs font-bold uppercase text-slate-400 tracking-wider">Duration / Summary</Label>
                 <div className="flex gap-2">
                    <Input className="h-11 rounded-xl w-1/3" placeholder="Duration" value={formData.duration || ''} onChange={e => setFormData({...formData, duration: e.target.value})} />
                    <Input className="h-11 rounded-xl w-2/3" placeholder="Short Summary" value={formData.summary || ''} onChange={e => setFormData({...formData, summary: e.target.value})} />
                 </div>
              </div>
              
              <div className="col-span-2 space-y-2">
                  <Label className="text-xs font-bold uppercase text-slate-400 tracking-wider">Cover Image</Label>
                  <div className="flex gap-4 items-center">
                      <div className="flex-1">
                         <div className="relative">
                            <Input 
                               className="pl-10 h-11 rounded-xl" 
                               placeholder="Image URL or Upload..." 
                               value={formData.image_url || ''} 
                               onChange={e => setFormData({...formData, image_url: e.target.value})} 
                            />
                            <div className="absolute left-3 top-3.5"><UploadCloud className="h-4 w-4 text-slate-400" /></div>
                         </div>
                      </div>
                      <div className="relative overflow-hidden">
                          <Button variant="outline" disabled={uploading} className="h-11 rounded-xl border-dashed">
                             {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Upload File'}
                          </Button>
                          <input 
                             type="file" 
                             className="absolute inset-0 opacity-0 cursor-pointer"
                             accept="image/*"
                             onChange={handleImageUpload}
                          />
                      </div>
                  </div>
                  {formData.image_url && <img src={formData.image_url} alt="Preview" className="h-20 w-32 object-cover rounded-lg border border-slate-200 mt-2" />}
              </div>
            </div>

            <div className="space-y-3">
               <div className="flex justify-between items-center bg-slate-50 p-3 rounded-xl">
                  <Label className="text-sm font-bold text-slate-700">Detailed Description</Label>
               </div>
               
               <SimpleEditor 
                  value={formData.long_description} 
                  onChange={(val) => setFormData({...formData, long_description: val})} 
               />
            </div>

            <div className="border border-slate-100 rounded-2xl p-6 bg-[#F0F7FF]">
               <h3 className="font-black text-lg text-[#111418] mb-4 flex items-center gap-2">Registration Call-to-Action <span className="text-xs font-normal text-slate-500 bg-white px-2 py-0.5 rounded-full border border-slate-200">Optional</span></h3>
               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                     <Label className="text-xs font-bold uppercase text-slate-500">Button Text</Label>
                     <Input placeholder="e.g. Register for Cohort 12" value={formData.registration_button_text || ''} onChange={e => setFormData({...formData, registration_button_text: e.target.value})} className="bg-white" />
                  </div>
                  <div className="space-y-2">
                     <Label className="text-xs font-bold uppercase text-slate-500">Button Link (URL)</Label>
                     <Input placeholder="https://paystack.com/..." value={formData.registration_button_link || ''} onChange={e => setFormData({...formData, registration_button_link: e.target.value})} className="bg-white" />
                  </div>
               </div>
            </div>

            <div className="border border-slate-100 rounded-2xl p-6 bg-slate-50/50">
               <div className="flex justify-between items-center mb-6">
                  <h3 className="font-black text-lg text-slate-800">Curriculum Modules</h3>
               </div>
               
               <div className="space-y-3">
                   {formData.curriculum?.map((mod: any, i: number) => (
                      <div key={i} className="flex gap-3 items-start bg-white p-3 rounded-xl shadow-sm border border-slate-100">
                         <div className="grid gap-2 flex-1">
                            <Input className="h-9 border-none bg-slate-50 focus:bg-white transition-colors font-bold" placeholder="Module Title" value={mod.title || ''} onChange={e => updateModule(i, 'title', e.target.value)} />
                            <Input className="h-9 border-none bg-slate-50 focus:bg-white transition-colors text-xs" placeholder="Description" value={mod.desc || ''} onChange={e => updateModule(i, 'desc', e.target.value)} />
                         </div>
                         <Button variant="ghost" size="icon" onClick={() => removeModule(i)} className="hover:bg-red-50 hover:text-red-500 h-8 w-8 rounded-lg"><X className="h-4 w-4" /></Button>
                      </div>
                   ))}
               </div>
               <Button variant="outline" size="sm" onClick={addModule} className="mt-4 w-full border-dashed h-12 rounded-xl border-slate-300 text-slate-500 hover:bg-white hover:text-[#137fec] hover:border-[#137fec] transition-all">
                   <Plus className="mr-2 h-4 w-4" /> Add New Module
               </Button>
            </div>

             <div className="border border-slate-100 rounded-2xl p-6 bg-slate-50/50">
               <div className="flex justify-between items-center mb-6">
                  <h3 className="font-black text-lg text-slate-800">Learning Outcomes</h3>
               </div>
               
               <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                   {formData.learning_outcomes?.map((out: string, i: number) => (
                      <div key={i} className="flex gap-2 items-center bg-white p-2 rounded-lg border border-slate-100 shadow-sm">
                         <div className="h-2 w-2 rounded-full bg-green-500 shrink-0 ml-2"></div>
                         <Input className="border-none h-8 text-sm focus:ring-0" value={out || ''} onChange={e => updateOutcome(i, e.target.value)} />
                         <Button variant="ghost" size="icon" onClick={() => removeOutcome(i)} className="h-6 w-6 hover:text-red-500"><X className="h-3 w-3" /></Button>
                      </div>
                   ))}
               </div>
               <Button variant="outline" size="sm" onClick={addOutcome} className="mt-4 w-full border-dashed h-12 rounded-xl border-slate-300 text-slate-500 hover:bg-white hover:text-green-600 hover:border-green-600 transition-all">
                   <Plus className="mr-2 h-4 w-4" /> Add Outcome
               </Button>
            </div>

          </div>

          <div className="flex justify-between items-center mt-6 pt-6 border-t border-slate-100">
             <Button variant="ghost" onClick={() => setIsOpen(false)} className="text-slate-400 hover:text-slate-600">Cancel</Button>
             <Button disabled={saving} onClick={handleSave} className="bg-[#137fec] hover:bg-blue-700 text-white h-12 px-8 rounded-xl font-bold shadow-lg shadow-blue-200">
                 {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : (isEditing ? 'Save Changes' : 'Create Program')}
             </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}