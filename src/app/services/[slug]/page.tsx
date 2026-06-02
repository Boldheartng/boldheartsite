import { createClient } from '@/utils/supabase/server'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { CheckCircle2, ArrowLeft, Phone, Calendar } from 'lucide-react'

// Define props type for Next.js 15+
interface PageProps {
  params: Promise<{ slug: string }>
}

export default async function ServiceDetailsPage({ params }: PageProps) {
  // 1. Unwrap the params
  const { slug } = await params
  
  const supabase = await createClient()

  // 2. Fetch the specific service
  const { data: service } = await supabase
    .from('services')
    .select('*')
    .eq('slug', slug)
    .single()

  // 3. Handle 404 if not found
  if (!service) {
    return notFound()
  }

  return (
    <div className="min-h-screen bg-slate-50 font-sans">
      
      {/* HERO BANNER */}
      <div className="relative h-80 md:h-96 w-full bg-slate-900 overflow-hidden">
        {service.image_url ? (
            <>
              <img 
                src={service.image_url} 
                alt={service.title} 
                className="w-full h-full object-cover opacity-40"
              />
              <div className="absolute inset-0 bg-linear-to-t from-slate-900 to-transparent" />
            </>
        ) : (
            <div className="absolute inset-0 bg-slate-800 opacity-50" />
        )}
        
        <div className="absolute bottom-0 left-0 w-full p-6 md:p-12 text-white container mx-auto">
          <Link href="/services" className="inline-flex items-center text-blue-200 hover:text-white mb-4 transition-colors">
            <ArrowLeft className="mr-2 h-4 w-4" /> Back to Services
          </Link>
          <h1 className="text-4xl md:text-5xl font-black tracking-tight mb-2">
            {service.title}
          </h1>
          <p className="text-lg md:text-xl text-slate-300 max-w-2xl">
            {service.summary}
          </p>
        </div>
      </div>

      {/* MAIN CONTENT AREA */}
      <div className="container mx-auto px-4 md:px-6 py-12">
        <div className="grid lg:grid-cols-3 gap-8">
          
          {/* LEFT: Full Description */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-100">
              <h2 className="text-2xl font-bold text-[#111418] mb-6">About this Service</h2>
              
              {/* RICH TEXT RENDERER */}
              <div 
                className="prose prose-slate max-w-none prose-headings:font-bold prose-headings:text-[#111418] prose-p:text-slate-600 prose-li:text-slate-600 prose-strong:text-slate-800"
                dangerouslySetInnerHTML={{ 
                    __html: service.long_description || service.full_content || "<p>No detailed description available yet.</p>" 
                }} 
              />

              {/* DYNAMIC FEATURE LIST */}
              {service.features && service.features.length > 0 && (
                  <div className="mt-10 p-6 bg-blue-50 rounded-xl border border-blue-100">
                     <h3 className="font-bold text-[#111418] mb-4 text-lg">Why Choose BoldHeart for {service.title}?</h3>
                     <ul className="grid gap-3">
                       {service.features.map((feature: string, index: number) => (
                           <li key={index} className="flex items-start gap-2">
                             <CheckCircle2 className="h-5 w-5 text-[#137fec] mt-0.5 shrink-0" />
                             <span className="text-sm font-medium text-slate-700">{feature}</span>
                           </li>
                       ))}
                     </ul>
                  </div>
              )}
            </div>
          </div>

          {/* RIGHT: Booking Sidebar */}
          <div className="lg:col-span-1">
             <div className="sticky top-24 space-y-6">
               
               {/* Book Now Card */}
               <Card className="border-t-4 border-t-[#137fec] shadow-md bg-white">
                  <CardHeader>
                    <CardTitle>Interested in this service?</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <p className="text-sm text-slate-500">
                      Schedule a free consultation to discuss how we can support you with {service.title}.
                    </p>
                    <Link href="/contact" className="block">
                      <Button className="w-full h-12 bg-[#137fec] font-bold text-base hover:bg-blue-600 shadow-lg shadow-blue-200">
                        Book Consultation
                      </Button>
                    </Link>
                    <div className="text-center text-xs text-slate-400">
                      No commitment required.
                    </div>
                  </CardContent>
               </Card>

               {/* Contact Info Card */}
               <div className="bg-[#111418] rounded-xl p-6 text-white shadow-xl">
                  <h3 className="font-bold mb-4 text-lg">Need Immediate Help?</h3>
                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                       <div className="h-10 w-10 rounded-full bg-white/10 flex items-center justify-center">
                         <Phone className="h-5 w-5" />
                       </div>
                       <div>
                         <p className="text-xs text-slate-400 uppercase font-bold tracking-wider">Call Us 24/7</p>
                         <p className="font-bold text-lg">+234 800 BOLDHEART</p>
                       </div>
                    </div>
                    <div className="flex items-center gap-3">
                       <div className="h-10 w-10 rounded-full bg-white/10 flex items-center justify-center">
                         <Calendar className="h-5 w-5" />
                       </div>
                       <div>
                         <p className="text-xs text-slate-400 uppercase font-bold tracking-wider">Availability</p>
                         <p className="font-bold">Mon - Sun: 24 Hours</p>
                       </div>
                    </div>
                  </div>
               </div>

             </div>
          </div>

        </div>
      </div>

    </div>
  )
}