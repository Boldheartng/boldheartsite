'use client'

import { useState, useEffect, useRef } from 'react'
import { createClient } from '@/utils/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import { 
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter 
} from "@/components/ui/dialog"
import { 
  Loader2, Plus, Pencil, Trash2, Image as ImageIcon, UploadCloud, X,
  Bold, Italic, List, Type, FileText
} from 'lucide-react'
import { toast } from 'sonner'

// --- SIMPLE RICH TEXT EDITOR ---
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
    } else if (tag === 'h2') {
        newText = `${before}<h2>${selection || 'Heading'}</h2>${after}`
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
        <Button type="button" variant="ghost" size="sm" onClick={() => insertTag('h2')} className="h-8 w-8 p-0 hover:bg-white hover:shadow-sm"><Type className="h-4 w-4" /></Button>
        <Button type="button" variant="ghost" size="sm" onClick={() => insertTag('ul')} className="h-8 w-8 p-0 hover:bg-white hover:shadow-sm"><List className="h-4 w-4" /></Button>
      </div>
      <textarea
        ref={textareaRef}
        className="w-full h-100 p-4 text-sm font-mono focus:outline-none resize-none text-slate-600 leading-relaxed"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Write your article content here..."
      />
    </div>
  )
}

// --- MAIN COMPONENT ---
export default function AdminBlog() {
  const supabase = createClient()
  const [posts, setPosts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  
  const [isOpen, setIsOpen] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  
  const [formData, setFormData] = useState({
    id: '', title: '', slug: '', summary: '', content: '', 
    image_url: '', is_published: false, author_name: 'BoldHeart Editor'
  })

  // 1. Fetch Posts
  const fetchPosts = async () => {
    setLoading(true)
    const { data } = await supabase.from('posts').select('*').order('created_at', { ascending: false })
    if (data) setPosts(data)
    setLoading(false)
  }

  useEffect(() => { fetchPosts() }, [])

  // 2. Handlers
  const handleCreate = () => {
    setFormData({ 
      id: '', title: '', slug: '', summary: '', content: '', 
      image_url: '', is_published: false, author_name: 'BoldHeart Editor' 
    })
    setIsEditing(false); setIsOpen(true)
  }

  const handleEdit = (post: any) => {
    setFormData({ 
        ...post, 
        is_published: post.is_published === true,
        // Ensure content isn't null for the editor
        content: post.content || ''
    })
    setIsEditing(true); setIsOpen(true)
  }

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.length) return
    setUploading(true)
    const file = e.target.files[0]
    const fileName = `blog-${Date.now()}.${file.name.split('.').pop()}`
    try {
      const { error } = await supabase.storage.from('images').upload(fileName, file)
      if (error) throw error
      const { data } = supabase.storage.from('images').getPublicUrl(fileName)
      setFormData(prev => ({ ...prev, image_url: data.publicUrl }))
      toast.success('Image uploaded!')
    } catch { 
        toast.error('Upload failed') 
    } finally { 
        setUploading(false) 
    }
  }

  const handleRemoveImage = () => {
    setFormData(prev => ({ ...prev, image_url: '' }))
  }

  const handleSave = async () => {
    if (!formData.title || !formData.slug) return toast.error('Title and Slug required')
    
    setSaving(true)
    // Remove ID from payload for insert/update logic
    const { id, ...payload } = formData
    
    let error
    if (isEditing) {
      const res = await supabase.from('posts').update(payload).eq('id', id)
      error = res.error
    } else {
      const res = await supabase.from('posts').insert([payload])
      error = res.error
    }

    if (error) {
        toast.error('Failed to save: ' + error.message)
    } else { 
        toast.success(isEditing ? 'Post updated!' : 'Post published!')
        setIsOpen(false)
        fetchPosts() 
    }
    setSaving(false)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this post? This action cannot be undone.')) return
    const { error } = await supabase.from('posts').delete().eq('id', id)
    if (error) {
        toast.error('Failed to delete post')
    } else {
        toast.success('Post deleted')
        fetchPosts()
    }
  }

  return (
    <div className="max-w-400 mx-auto space-y-8 p-8 min-h-screen bg-slate-50/50">
      
      <div className="flex justify-between items-center">
        <div>
            <h1 className="text-3xl font-black text-[#111418]">Blog Manager</h1>
            <p className="text-slate-500 font-medium mt-1">Manage your news and articles.</p>
        </div>
        <Button onClick={handleCreate} className="bg-[#137fec] hover:bg-blue-600 h-11 px-6 rounded-xl font-bold shadow-lg shadow-blue-200">
            <Plus className="mr-2 h-4 w-4" /> New Post
        </Button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64">
            <Loader2 className="h-10 w-10 animate-spin text-slate-300" />
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {posts.map((post) => (
            <Card key={post.id} className="group hover:shadow-xl hover:border-blue-100 transition-all overflow-hidden flex flex-col border-slate-200 rounded-2xl h-full">
              <div className="h-48 bg-slate-100 relative overflow-hidden">
                {post.image_url ? (
                  <img src={post.image_url} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-slate-300 bg-slate-50"><ImageIcon className="h-10 w-10 opacity-50" /></div>
                )}
                <div className="absolute top-3 right-3">
                  <Badge variant={post.is_published ? "default" : "secondary"} className={`shadow-sm ${post.is_published ? "bg-green-600 hover:bg-green-700" : "bg-slate-500 hover:bg-slate-600"}`}>
                    {post.is_published ? 'Published' : 'Draft'}
                  </Badge>
                </div>
              </div>
              
              <CardHeader className="pb-2">
                <CardTitle className="line-clamp-2 leading-tight text-lg">{post.title}</CardTitle>
                <div className="text-xs text-slate-500 line-clamp-3 mt-2 leading-relaxed">{post.summary || "No summary provided."}</div>
              </CardHeader>
              
              <CardContent className="mt-auto pt-4 border-t border-slate-100">
                <div className="grid grid-cols-2 gap-3">
                    <Button size="sm" variant="outline" className="w-full hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200 font-bold" onClick={() => handleEdit(post)}>
                        <Pencil className="mr-2 h-3.5 w-3.5" /> Edit
                    </Button>
                    <Button size="sm" variant="outline" className="w-full hover:bg-red-50 hover:text-red-600 hover:border-red-200 font-bold text-slate-500" onClick={() => handleDelete(post.id)}>
                        <Trash2 className="mr-2 h-3.5 w-3.5" /> Delete
                    </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* EDITOR DIALOG */}
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto rounded-[2rem]">
          <DialogHeader className="mb-4">
            <DialogTitle className="text-2xl font-black">{isEditing ? 'Edit Article' : 'Create New Article'}</DialogTitle>
          </DialogHeader>
          
          <div className="grid gap-8 py-2">
            
            {/* Top Row: Title & Slug */}
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label className="text-xs font-bold uppercase text-slate-400 tracking-wider">Article Title</Label>
                <Input 
                    className="h-11 rounded-xl font-bold"
                    value={formData.title} 
                    onChange={e => {
                        const title = e.target.value
                        setFormData(prev => ({ 
                            ...prev, 
                            title, 
                            slug: !isEditing ? title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '') : prev.slug 
                        }))
                    }} 
                />
              </div>
              <div className="space-y-2">
                <Label className="text-xs font-bold uppercase text-slate-400 tracking-wider">Slug (URL)</Label>
                <Input 
                    className="h-11 rounded-xl font-mono text-sm bg-slate-50"
                    value={formData.slug} 
                    onChange={e => setFormData({...formData, slug: e.target.value})} 
                />
              </div>
            </div>

            {/* Banner Image */}
            <div className="space-y-2">
               <Label className="text-xs font-bold uppercase text-slate-400 tracking-wider">Banner Image</Label>
               {formData.image_url ? (
                 <div className="relative h-48 w-full rounded-xl overflow-hidden border border-slate-200 group">
                   <img src={formData.image_url} className="h-full w-full object-cover" />
                   <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                     <Button variant="destructive" size="sm" onClick={handleRemoveImage} className="rounded-full">
                       <X className="mr-2 h-4 w-4" /> Remove Image
                     </Button>
                   </div>
                 </div>
               ) : (
                 <div className="flex gap-4 items-center">
                    <Label htmlFor="blog-upload" className="flex-1 cursor-pointer">
                        <div className="h-12 border border-dashed border-slate-300 rounded-xl flex items-center justify-center hover:bg-slate-50 hover:border-[#137fec] transition-all text-slate-500 text-sm font-medium">
                            <UploadCloud className="mr-2 h-4 w-4" /> Click to Upload Cover Image
                        </div>
                        <input id="blog-upload" type="file" accept="image/*" className="hidden" onChange={handleImageUpload} disabled={uploading} />
                    </Label>
                 </div>
               )}
            </div>

            {/* Summary */}
            <div className="space-y-2">
              <Label className="text-xs font-bold uppercase text-slate-400 tracking-wider">Short Summary (SEO)</Label>
              <Textarea 
                className="h-24 resize-none rounded-xl" 
                value={formData.summary} 
                onChange={e => setFormData({...formData, summary: e.target.value})} 
                placeholder="A brief description for search engines and cards..."
              />
            </div>

            {/* Content Editor */}
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                 <Label className="text-xs font-bold uppercase text-slate-400 tracking-wider">Article Content</Label>
                 <span className="text-[10px] bg-slate-100 text-slate-500 px-2 py-1 rounded font-mono">HTML/Markdown Supported</span>
              </div>
              <SimpleEditor 
                value={formData.content} 
                onChange={(val) => setFormData({...formData, content: val})} 
              />
            </div>

            {/* Publishing Status */}
            <div className="flex items-center space-x-2 bg-slate-50 p-4 rounded-xl border border-slate-100 w-fit">
              <Checkbox 
                id="pub" 
                checked={formData.is_published} 
                onCheckedChange={c => setFormData({...formData, is_published: c === true})} 
              />
              <div className="grid gap-1.5 leading-none">
                  <Label htmlFor="pub" className="text-sm font-bold cursor-pointer">Publish Immediately</Label>
              </div>
            </div>
          </div>

          <DialogFooter className="gap-2 pt-4 border-t border-slate-100 mt-4">
            <Button variant="ghost" onClick={() => setIsOpen(false)} className="text-slate-400 hover:text-slate-600">Cancel</Button>
            <Button disabled={saving || uploading} onClick={handleSave} className="bg-[#137fec] hover:bg-blue-600 h-11 px-8 rounded-xl font-bold shadow-lg shadow-blue-200">
                {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : (isEditing ? 'Update Post' : 'Publish Post')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}