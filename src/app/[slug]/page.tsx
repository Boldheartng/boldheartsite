import { createClient } from '@/utils/supabase/server'
import { notFound } from 'next/navigation'

export const revalidate = 60; // Cache pages for 60 seconds

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const supabase = await createClient()
  const { data: page } = await supabase.from('pages').select('title, meta_description').eq('slug', slug).single()
  
  if (!page) return { title: 'Page Not Found' }
  
  return {
    title: `${page.title} | BoldHeart Care`,
    description: page.meta_description || `Learn more about ${page.title} at BoldHeart.`
  }
}

export default async function DynamicPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const supabase = await createClient()

  const { data: page } = await supabase
    .from('pages')
    .select('*')
    .eq('slug', slug)
    .eq('is_published', true)
    .single()

  if (!page) {
    return notFound()
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <div className="bg-[#111418] text-white py-20 relative">
         <div className="container mx-auto px-4 text-center max-w-4xl relative z-10">
            <h1 className="text-4xl md:text-5xl font-black mb-4">{page.title}</h1>
         </div>
         <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>
      </div>

      {/* Content */}
      <div className="container mx-auto px-4 py-16 max-w-4xl">
         <article 
            className="prose prose-lg max-w-none prose-headings:font-bold prose-headings:text-[#111418] prose-a:text-[#137fec] prose-img:rounded-2xl"
            dangerouslySetInnerHTML={{ __html: page.content }} 
         />
      </div>
    </div>
  )
}