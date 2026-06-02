import Link from 'next/link'
import { createClient } from '@/utils/supabase/server'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Calendar, User, ArrowRight } from 'lucide-react'

export const revalidate = 0;

export default async function BlogPage() {
  const supabase = await createClient()
  const { data: posts } = await supabase
    .from('posts')
    .select('*')
    .eq('is_published', true)
    .order('created_at', { ascending: false })

  return (
    <div className="min-h-screen bg-[#F8F9FA] pb-20">
      <section className="bg-[#111418] text-white py-20">
        <div className="container px-4 text-center">
          <h1 className="text-4xl font-black mb-4">News & Insights</h1>
          <p className="text-slate-400 max-w-2xl mx-auto">Latest updates, care tips, and professional advice from the BoldHeart team.</p>
        </div>
      </section>

      <section className="container px-4 py-16 mx-auto">
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {posts && posts.length > 0 ? (
            posts.map((post) => (
              <Link key={post.id} href={`/blog/${post.slug}`} className="group">
                <Card className="h-full border-slate-200 hover:shadow-xl transition-all duration-300 overflow-hidden flex flex-col">
                  <div className="h-52 overflow-hidden bg-slate-100">
                    {post.image_url ? (
                      <img src={post.image_url} alt={post.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-slate-300">No Image</div>
                    )}
                  </div>
                  <CardContent className="flex-1 p-6">
                    <div className="flex items-center gap-4 text-xs text-slate-500 mb-3">
                      <span className="flex items-center gap-1"><Calendar className="h-3 w-3" /> {new Date(post.created_at).toLocaleDateString()}</span>
                      <span className="flex items-center gap-1"><User className="h-3 w-3" /> {post.author_name}</span>
                    </div>
                    <h3 className="text-xl font-bold text-[#111418] mb-3 group-hover:text-[#137fec] transition-colors line-clamp-2">
                      {post.title}
                    </h3>
                    <p className="text-slate-500 text-sm line-clamp-3 leading-relaxed">
                      {post.summary}
                    </p>
                  </CardContent>
                  <div className="p-6 pt-0 mt-auto">
                    <span className="text-[#137fec] text-sm font-bold flex items-center">Read Article <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" /></span>
                  </div>
                </Card>
              </Link>
            ))
          ) : (
            <div className="col-span-full text-center py-20 text-slate-500">No articles published yet.</div>
          )}
        </div>
      </section>
    </div>
  )
}