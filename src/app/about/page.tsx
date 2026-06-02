import { createClient } from '@/utils/supabase/server'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Heart, Briefcase, Shield, Star, Users, Building2, Home, Handshake, ArrowRight, LucideIcon } from 'lucide-react'
import Link from 'next/link'

// Helper to map DB strings to Icon Components
const iconMap: Record<string, LucideIcon> = {
  heart: Heart,
  briefcase: Briefcase,
  shield: Shield,
  star: Star,
  users: Users,
  building: Building2,
  home: Home,
  handshake: Handshake
}

// Helper for dynamic colors for Core Values
const colorMap: Record<string, { bg: string, text: string }> = {
  red: { bg: 'bg-red-50', text: 'text-red-500' },
  blue: { bg: 'bg-blue-50', text: 'text-blue-500' },
  green: { bg: 'bg-green-50', text: 'text-green-500' },
  purple: { bg: 'bg-purple-50', text: 'text-purple-500' },
}

export default async function AboutPage() {
  const supabase = await createClient()

  // Fetch all 3 datasets in parallel
  const [infoRes, valuesRes, teamRes] = await Promise.all([
    supabase.from('about_info').select('*').single(),
    supabase.from('core_values').select('*').order('display_order'),
    supabase.from('team_members').select('*').order('display_order')
  ])

  const info = infoRes.data
  const values = valuesRes.data || []
  const team = teamRes.data || []

  return (
    <div className="flex flex-col min-h-screen bg-white font-sans">
      
      {/* 0. NEW HERO SECTION (Image Left, Text Right) */}
      <section className="container px-4 md:px-6 mx-auto py-16 lg:py-24">
        <div className="grid md:grid-cols-2 gap-12 lg:gap-20 items-center">
          
          {/* LEFT: Image (Clean, Full Width, No Effects) */}
          <div className="relative h-96 lg:h-128 w-full overflow-hidden order-1">
             {info?.hero_image ? (
               <img 
                 src={info.hero_image} 
                 alt="About Us" 
                 className="object-cover w-full h-full"
               />
             ) : (
               <div className="w-full h-full bg-slate-100 flex items-center justify-center text-slate-400">
                 No Image Uploaded
               </div>
             )}
          </div>

          {/* RIGHT: Text (From Database) */}
          <div className="space-y-6 order-2">
            <span className="inline-block py-1 px-3 rounded-full bg-blue-50 text-[#137fec] font-bold tracking-wider uppercase text-xs">
              About BoldHeart Care
            </span>
            <h1 className="text-4xl lg:text-5xl font-black tracking-tight text-[#111418] leading-tight">
              {info?.hero_title || 'Redefining Care in Nigeria'}
            </h1>
            <p className="text-slate-500 text-lg leading-relaxed">
              We are dedicated to setting a new benchmark in the Nigerian healthcare sector. By combining international standards with deep local understanding, we provide care that feels like family.
            </p>
            <div className="pt-4">
              <Link href="/contact">
                <Button className="h-14 px-8 bg-[#137fec] hover:bg-blue-600 text-white font-bold text-base shadow-lg shadow-blue-200">
                  Contact Us
                </Button>
              </Link>
            </div>
          </div>

        </div>
      </section>

      {/* 1. EXECUTIVE OVERVIEW (Vision & Mission) */}
      <section className="container px-4 md:px-6 mx-auto py-16 lg:py-24 text-center bg-[#F8F9FA] rounded-3xl mb-20">
        <span className="text-[#137fec] font-bold tracking-wider uppercase text-sm">Executive Overview</span>
        <h2 className="text-3xl font-black tracking-tight text-[#111418] sm:text-4xl mt-4 mb-12">
           Driven by Purpose
        </h2>
        
        <div className="grid md:grid-cols-2 gap-12 max-w-4xl mx-auto">
          <div className="flex flex-col items-center">
            <h3 className="text-[#137fec] font-bold uppercase tracking-wider text-sm mb-4">Our Vision</h3>
            <p className="text-slate-500 leading-relaxed max-w-sm">
              {info?.vision || 'To be the standard of excellence in caregiving, empowering lives through compassionate service and professional training.'}
            </p>
          </div>
          
          <div className="flex flex-col items-center">
            <h3 className="text-[#137fec] font-bold uppercase tracking-wider text-sm mb-4">Our Mission</h3>
            <p className="text-slate-500 leading-relaxed max-w-sm">
              {info?.mission || 'Empowering families and healthcare institutions with reliable, trained professionals who lead with empathy and integrity.'}
            </p>
          </div>
        </div>
      </section>

      {/* 2. CORE VALUES SECTION (2x2 Grid) */}
      <section className="bg-white py-20">
        <div className="container px-4 md:px-6 mx-auto">
          <div className="max-w-2xl mb-16">
            <h2 className="text-3xl font-black text-[#111418] mb-4">Our Core Values</h2>
            <p className="text-slate-500">
              Built on a foundation of trust and dedication, these principles guide every interaction at BoldHeart Care.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {values.map((value) => {
              const IconComponent = iconMap[value.icon_name || 'star'] || Star
              const colors = colorMap[value.color_theme || 'blue'] || colorMap.blue

              return (
                <Card key={value.id} className="border-none shadow-sm p-2 bg-slate-50">
                  <CardContent className="p-6 flex items-start gap-4">
                    <div className={`h-12 w-12 rounded-lg ${colors.bg} ${colors.text} flex items-center justify-center shrink-0`}>
                      <IconComponent className="h-6 w-6 fill-current" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-[#111418] mb-2">{value.title}</h3>
                      <p className="text-sm text-slate-500 leading-relaxed">
                        {value.description}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </div>
      </section>

      {/* 3. WHO WE SERVE (4-Column Centered) */}
      <section className="py-20">
        <div className="container px-4 md:px-6 mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-4">
            <div className="max-w-2xl">
              <h2 className="text-3xl font-black text-[#111418] mb-4">Who We Serve</h2>
              <p className="text-slate-500 text-lg">
                We bridge the gap in care by partnering with diverse stakeholders across the healthcare ecosystem.
              </p>
            </div>
            <Link href="/services" className="text-[#137fec] font-bold flex items-center hover:gap-2 transition-all shrink-0">
              View All Services <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { title: 'Families', icon: <Users className="h-6 w-6" />, desc: 'Providing peace of mind for your loved ones with reliable home care.' },
              { title: 'Hospitals', icon: <Building2 className="h-6 w-6" />, desc: 'Reliable post-discharge support and professional staffing solutions.' },
              { title: 'Care Homes', icon: <Home className="h-6 w-6" />, desc: 'Trusted staffing partnerships to maintain high standards of resident care.' },
              { title: 'NGOs', icon: <Handshake className="h-6 w-6" />, desc: 'Collaborating on community health initiatives and caregiver training.' },
            ].map((item, i) => (
              <div key={i} className="bg-[#F8F9FA] rounded-2xl p-8 text-center hover:shadow-xl transition-all duration-300">
                <div className="h-14 w-14 mx-auto bg-blue-100 text-[#137fec] rounded-full flex items-center justify-center mb-4">
                  {item.icon}
                </div>
                <h3 className="font-bold text-[#111418] text-lg mb-2">{item.title}</h3>
                <p className="text-xs text-slate-500 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. LEADERSHIP SECTION (Updated: 4 Columns in Top Row) */}
      <section className="bg-[#F8F9FA] py-20">
        <div className="container px-4 md:px-6 mx-auto">
          <div className="max-w-2xl mb-16 text-center mx-auto">
            <h2 className="text-3xl font-black text-[#111418] mb-4">Meet Our Leadership</h2>
            <p className="text-slate-500">
              Our team combines decades of medical expertise and operational excellence to lead the future of care in Nigeria.
            </p>
          </div>

          {/* Single Grid Row for All Leaders */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {team.map((leader) => (
              <div key={leader.id} className="flex flex-col items-center text-center">
                <div className="h-40 w-40 rounded-full overflow-hidden border-4 border-[#E1E4E8] shadow-sm mb-6">
                  <img 
                    src={leader.image_url} 
                    alt={leader.name} 
                    className="w-full h-full object-cover"
                  />
                </div>
                <h3 className="font-bold text-[#111418] text-xl mb-1">{leader.name}</h3>
                <p className="text-[#137fec] font-bold uppercase text-xs tracking-wider mb-3">{leader.role}</p>
                <p className="text-sm text-slate-500 leading-relaxed max-w-64 mx-auto">{leader.bio}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. CTA SECTION */}
      <section className="bg-[#137fec] py-20 text-center">
        <div className="container px-4 md:px-6 mx-auto">
          <h2 className="text-3xl font-black text-white mb-6">Ready to Experience Exceptional Care?</h2>
          <p className="text-blue-100 text-lg mb-10 max-w-2xl mx-auto">
            Whether you need compassionate care for a loved one or professional training for your staff, BoldHeart Care is here to help.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link href="/contact">
              <Button className="h-14 px-8 bg-white text-[#137fec] hover:bg-slate-50 font-bold text-base">
                Contact Us
              </Button>
            </Link>
            <Link href="/training">
              <Button variant="outline" className="h-14 px-8 border-white text-white hover:bg-white/10 font-bold text-base bg-transparent">
                Explore Training
              </Button>
            </Link>
          </div>
        </div>
      </section>

    </div>
  )
}