import { createClient } from '@/utils/supabase/server'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card'
import { 
  Heart, Activity, Brain, Stethoscope, Baby, Home, 
  CheckCircle2, ArrowRight, Clock, UserCheck, 
  Building2, Phone, GraduationCap 
} from 'lucide-react'
import Link from 'next/link'

export const revalidate = 0;

const iconMap: Record<string, any> = {
  heart: Heart,
  activity: Activity,
  brain: Brain,
  stethoscope: Stethoscope,
  baby: Baby,
  home: Home,
};

const PAGE_ID = '00000000-0000-0000-0000-000000000001';

export default async function ServicesPage() {
  const supabase = await createClient()

  const [metaRes, servicesRes] = await Promise.all([
    supabase.from('services_page_content').select('*').eq('id', PAGE_ID).single(),
    supabase.from('services').select('*').order('display_order', { ascending: true })
  ])

  const meta = metaRes.data || {}
  const serviceList = servicesRes.data || []

  // HERO DATA
  const hero = {
    title: meta.hero_title || "Compassionate Care for Your Loved Ones",
    subtitle: meta.hero_subtitle || "We provide specialized support tailored to the unique needs of Nigerian families.",
    badge: meta.hero_badge || "World-Class Healthcare in Nigeria",
    bg: meta.hero_bg_image || null // Null allows fallback
  }

  // TRAINING CARD DATA
  const training = {
    title: meta.training_title || "Healthcare Training",
    desc: meta.training_description || "Looking to start a career in healthcare? We offer certified training programs.",
    list: meta.training_list || ['Care Certificate', 'First Aid & CPR', 'Manual Handling'],
    show: meta.training_show_card !== false, // Show by default
    link: meta.training_button_link || "/training"
  }

  return (
    <div className="flex flex-col min-h-screen bg-white font-sans">
      
      {/* 1. HERO SECTION */}
      <section className="relative w-full py-20 md:py-32 bg-slate-900 flex items-center justify-center overflow-hidden">
        
        {/* Dynamic Background or Fallback Pattern */}
        {hero.bg ? (
             <div 
                className="absolute inset-0 z-0 opacity-20 bg-cover bg-center transition-all duration-1000"
                style={{ backgroundImage: `url('${hero.bg}')` }}
            />
        ) : (
            <div className="absolute inset-0 z-0 opacity-10 bg-[radial-gradient(#ffffff33_1px,transparent_1px)] bg-size-[16px_16px]"></div>
        )}
        
        <div className="container relative z-10 px-4 md:px-6 text-center">
          <div className="inline-block px-3 py-1 mb-6 text-xs font-bold tracking-wider text-[#137fec] uppercase bg-blue-900/50 rounded-full border border-blue-800">
            {hero.badge}
          </div>
          <h1 className="text-4xl font-black tracking-tight text-white sm:text-5xl md:text-6xl max-w-4xl mx-auto leading-tight">
            {hero.title}
          </h1>
          <p className="mt-6 text-lg text-slate-300 max-w-2xl mx-auto leading-relaxed">
            {hero.subtitle}
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center mt-8">
             <Link href="#services-grid">
                <Button size="lg" className="bg-[#137fec] hover:bg-blue-600 text-white font-bold h-14 px-8 w-full sm:w-auto rounded-xl">
                  View Our Services
                </Button>
             </Link>
             <Link href="/contact">
                <Button size="lg" variant="outline" className="bg-transparent border-slate-600 text-white hover:bg-white hover:text-slate-900 font-bold h-14 px-8 w-full sm:w-auto rounded-xl gap-2">
                  <Phone className="h-4 w-4" /> Speak to an Advisor
                </Button>
             </Link>
          </div>
        </div>
      </section>

      {/* 2. FEATURES BAR */}
      <section className="py-12 border-b border-slate-100 bg-white">
        <div className="container px-4 mx-auto">
           <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
              <div className="flex flex-col items-center gap-2">
                 <div className="h-10 w-10 bg-blue-50 text-[#137fec] rounded-full flex items-center justify-center mb-1"><UserCheck className="h-5 w-5" /></div>
                 <h3 className="font-bold text-slate-900">Certified Staff</h3>
                 <p className="text-xs text-slate-500">Fully vetted professionals</p>
              </div>
              <div className="flex flex-col items-center gap-2">
                 <div className="h-10 w-10 bg-blue-50 text-[#137fec] rounded-full flex items-center justify-center mb-1"><Clock className="h-5 w-5" /></div>
                 <h3 className="font-bold text-slate-900">24/7 Support</h3>
                 <p className="text-xs text-slate-500">Always here when needed</p>
              </div>
              <div className="flex flex-col items-center gap-2">
                 <div className="h-10 w-10 bg-blue-50 text-[#137fec] rounded-full flex items-center justify-center mb-1"><Heart className="h-5 w-5" /></div>
                 <h3 className="font-bold text-slate-900">Patient First</h3>
                 <p className="text-xs text-slate-500">Tailored care plans</p>
              </div>
              <div className="flex flex-col items-center gap-2">
                 <div className="h-10 w-10 bg-blue-50 text-[#137fec] rounded-full flex items-center justify-center mb-1"><Building2 className="h-5 w-5" /></div>
                 <h3 className="font-bold text-slate-900">Modern Facilities</h3>
                 <p className="text-xs text-slate-500">State-of-the-art equipment</p>
              </div>
           </div>
        </div>
      </section>

      {/* 3. SERVICES LIST */}
      <section id="services-grid" className="container px-4 md:px-6 py-20 mx-auto">
        <div className="text-center max-w-3xl mx-auto mb-16">
           <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl mb-4">Our Specialized Services</h2>
           <p className="text-slate-500 text-lg">
             We offer a comprehensive range of care solutions designed to improve quality of life.
           </p>
        </div>

        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          
          {serviceList.map((service) => {
              const IconComponent = iconMap[service.icon_name || 'activity'] || Activity
              return (
                <Card key={service.id} className="flex flex-col h-full border-none shadow-none ring-1 ring-slate-200 hover:ring-[#137fec] hover:shadow-xl transition-all duration-300 overflow-hidden rounded-2xl group">
                  <div className="h-56 w-full overflow-hidden bg-slate-100 relative">
                    {service.image_url ? (
                        <img src={service.image_url} alt={service.title} className="h-full w-full object-cover transition-transform group-hover:scale-105 duration-700" />
                    ) : (
                        <div className="w-full h-full flex items-center justify-center text-slate-300 bg-slate-50"><IconComponent className="h-16 w-16 opacity-20" /></div>
                    )}
                    {service.category && (
                        <div className="absolute top-4 left-4 bg-white/90 backdrop-blur px-3 py-1 rounded-full text-xs font-bold text-slate-900 uppercase tracking-wider shadow-sm">
                            {service.category}
                        </div>
                    )}
                  </div>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-xl font-bold text-[#111418]">{service.title}</CardTitle>
                  </CardHeader>
                  <CardContent className="flex-1">
                    <p className="text-slate-500 text-sm leading-relaxed mb-4">{service.summary}</p>
                    {service.features && service.features.length > 0 && (
                        <ul className="space-y-2 mb-4">
                            {service.features.map((feature: string, idx: number) => (
                                <li key={idx} className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                                     <CheckCircle2 className="h-4 w-4 text-[#137fec] shrink-0" /> {feature}
                                </li>
                            ))}
                        </ul>
                    )}
                  </CardContent>
                  <CardFooter className="pt-0 pb-6">
                    <Link href={`/services/${service.slug}`} className="w-full">
                      <Button className="w-full bg-blue-50 hover:bg-[#137fec] text-[#137fec] hover:text-white font-bold h-12 rounded-xl transition-colors justify-between group/btn">
                        View Details <ArrowRight className="h-4 w-4 ml-2 transition-transform group-hover/btn:translate-x-1" />
                      </Button>
                    </Link>
                  </CardFooter>
                </Card>
              )
          })}

          {/* DYNAMIC TRAINING CARD */}
          {training.show && (
            <Card className="flex flex-col h-full border-none shadow-xl bg-[#137fec] text-white overflow-hidden rounded-2xl relative">
                <div className="absolute top-0 right-0 p-32 bg-white/5 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none"></div>
                
                <CardHeader className="pb-4 relative z-10 pt-8">
                    <div className="h-12 w-12 bg-white/20 backdrop-blur rounded-xl flex items-center justify-center mb-4 text-white">
                        <GraduationCap className="h-6 w-6" />
                    </div>
                    <CardTitle className="text-2xl font-bold text-white">{training.title}</CardTitle>
                </CardHeader>
                <CardContent className="flex-1 relative z-10">
                    <p className="text-blue-100 text-sm leading-relaxed mb-6">{training.desc}</p>
                    <ul className="space-y-2 mb-6">
                        {training.list.map((item: string, idx: number) => (
                            <li key={idx} className="flex items-center gap-2 text-xs font-medium text-white">
                                <div className="h-1.5 w-1.5 bg-white rounded-full" /> {item}
                            </li>
                        ))}
                    </ul>
                </CardContent>
                <CardFooter className="relative z-10 pb-6">
                    <Link href={training.link} className="w-full">
                        <Button className="w-full bg-white text-[#137fec] hover:bg-blue-50 font-bold h-12 rounded-xl">
                            Explore Training <ArrowRight className="h-4 w-4 ml-2" />
                        </Button>
                    </Link>
                </CardFooter>
            </Card>
          )}

        </div>
      </section>

      {/* 4. CTA SECTION */}
      <section className="w-full py-24 bg-slate-50 border-t border-slate-100">
        <div className="container px-4 md:px-6 text-center mx-auto">
          <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl mb-6">
            Not sure which service is right for you?
          </h2>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link href="/contact">
              <Button size="lg" className="bg-[#137fec] hover:bg-blue-600 text-white font-bold h-14 px-8 rounded-xl w-full sm:w-auto">
                Get a Free Assessment
              </Button>
            </Link>
          </div>
        </div>
      </section>

    </div>
  )
}