import { createClient } from '@/utils/supabase/server'
import { notFound } from 'next/navigation'
import { Calendar, User, Clock, ChevronLeft } from 'lucide-react'
import Link from 'next/link'
import TableOfContents from './TableOfContents'
import ShareButton from './ShareButton' // <--- IMPORT HERE

export const revalidate = 0;

export default async function BlogPost({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const supabase = await createClient()
  
  const { data: post } = await supabase
    .from('posts')
    .select('*')
    .eq('slug', slug)
    .single()

  if (!post) return notFound()

  return (
    <div className="min-h-screen bg-white pb-20 font-sans">
      
      {/* HEADER */}
      <div className="bg-[#111418] text-white py-20 relative overflow-hidden">
        <div className="absolute inset-0 opacity-20 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>
        
        {/* Blur Effect Overlay */}
        {post.image_url && (
            <div 
                className="absolute inset-0 bg-cover bg-center opacity-30 blur-xl" 
                style={{backgroundImage: `url('${post.image_url}')`}}
            />
        )}
        
        <div className="container px-4 relative z-10 max-w-4xl mx-auto text-center">
          <div className="flex justify-between items-center mb-8">
             <Link href="/blog" className="inline-flex items-center text-slate-400 hover:text-white text-sm font-medium transition-colors">
               <ChevronLeft className="mr-1 h-4 w-4" /> Back to Blog
             </Link>
             
             {/* --- SHARE BUTTON ADDED HERE --- */}
             <ShareButton title={post.title} />
          </div>

          <h1 className="text-3xl md:text-5xl font-black mb-6 leading-tight">{post.title}</h1>
          
          <div className="flex flex-wrap justify-center items-center gap-4 md:gap-6 text-sm text-slate-400 font-medium">
            <span className="flex items-center gap-2"><Calendar className="h-4 w-4 text-[#137fec]" /> {new Date(post.created_at).toLocaleDateString()}</span>
            <span className="flex items-center gap-2"><User className="h-4 w-4 text-[#137fec]" /> {post.author_name}</span>
            <span className="flex items-center gap-2"><Clock className="h-4 w-4 text-[#137fec]" /> 5 min read</span>
          </div>
        </div>
      </div>

      {/* CONTENT LAYOUT */}
      <div className="container px-4 py-12 mx-auto max-w-6xl">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          
          {/* MAIN CONTENT */}
          <div className="lg:col-span-8">
            {post.image_url && (
              <img src={post.image_url} alt={post.title} className="w-full h-auto rounded-2xl shadow-sm mb-10 border border-slate-100" />
            )}
            
            <article 
              id="blog-content"
              className="prose prose-lg max-w-none prose-headings:font-bold prose-headings:text-[#111418] prose-a:text-[#137fec] prose-img:rounded-2xl prose-img:w-full prose-li:marker:text-[#137fec]"
              dangerouslySetInnerHTML={{ __html: post.content }} 
            />
          </div>

          {/* SIDEBAR */}
          <div className="lg:col-span-4 relative hidden lg:block">
            <div className="sticky top-24">
              <h4 className="text-xs font-black uppercase tracking-widest text-slate-400 mb-6 border-b border-slate-100 pb-2">On this page</h4>
              <TableOfContents />
            </div>
          </div>

        </div>
      </div>
    </div>
  )
}