'use client'

import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card'
import { 
  CheckCircle2, ArrowRight, Star, GraduationCap, Calendar, MapPin, Clock,
  HeartPulse, Activity, Brain, Stethoscope, Baby, Home, Users, ChevronRight
} from 'lucide-react'

// --- SHARED UTILS ---
const ICON_MAP: Record<string, any> = {
  heart: HeartPulse, activity: Activity, brain: Brain, 
  stethoscope: Stethoscope, baby: Baby, home: Home
};

interface HomeProps {
  content: any;
  services: any[];
  trainings: any[];
  events: any[];
}

// ==========================================
// 1. CLASSIC DESIGN (Corporate & Trustworthy)
// ==========================================
export const LayoutClassic = ({ content, services, trainings, events }: HomeProps) => {
  return (
    <div className="flex flex-col min-h-screen font-sans">
       
       {/* 1. HERO: Left Dark, Right Bright */}
       <section className="relative w-full py-32 lg:py-48 flex items-center overflow-hidden">
        {/* Background Image with Animation */}
        <div className="absolute inset-0 z-0">
            <img 
                src={content.hero_image_url} 
                alt="Hero" 
                className="w-full h-full object-cover animate-in fade-in zoom-in duration-2000"
            />
        </div>
        
        {/* Gradient Overlay: Dark on Left -> Transparent on Right */}
        <div className="absolute inset-0 bg-linear-to-r from-slate-900 via-slate-900/80 to-transparent z-10" />
        
        <div className="container relative z-20 px-4 text-center md:text-left">
          <div className="max-w-3xl mx-auto md:mx-0">
            <div className="inline-block px-3 py-1 mb-4 rounded-full bg-blue-500/20 text-blue-200 border border-blue-500/30 text-xs font-bold uppercase tracking-widest backdrop-blur-md">
                Welcome to BoldHeart
            </div>
            <h1 className="text-4xl font-extrabold text-white sm:text-6xl mb-6 leading-tight drop-shadow-md">
                {content.hero_title}
            </h1>
            <p className="text-lg text-slate-100 mb-8 max-w-xl drop-shadow-sm leading-relaxed">
                {content.hero_subtitle}
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link href="/training">
                <Button size="lg" className="bg-[#137fec] hover:bg-blue-600 text-white border-0 shadow-lg shadow-blue-900/20 transition-transform hover:-translate-y-1">
                    {content.hero_cta_text}
                </Button>
              </Link>
              <Link href="/services">
                <Button size="lg" variant="outline" className="text-white border-white hover:bg-white hover:text-slate-900 transition-transform hover:-translate-y-1">
                    View Services
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 2. ABOUT: White Background */}
      <section className="py-20 bg-white">
         <div className="container mx-auto px-4 grid lg:grid-cols-2 gap-16 items-center">
            <div className="relative group">
               <div className="absolute -inset-4 bg-blue-100 rounded-2xl rotate-2 group-hover:rotate-1 transition-transform duration-500"></div>
               <img 
                    src={content.about_image_url} 
                    alt="About" 
                    className="relative rounded-2xl shadow-2xl w-full object-cover h-100 transform group-hover:scale-[1.02] transition-transform duration-500" 
                />
               <div className="absolute -bottom-6 -right-6 bg-white p-6 rounded-xl shadow-xl hidden md:block border border-slate-100 animate-bounce duration-3000">
                  <p className="text-4xl font-black text-[#137fec]">{content.stats_satisfaction || '98%'}</p>
                  <p className="text-xs font-bold text-slate-500 uppercase">Client Satisfaction</p>
               </div>
            </div>
            <div className="space-y-6">
               <h2 className="text-3xl font-bold text-slate-900 border-l-4 border-[#137fec] pl-4">
                  {content.about_title}
               </h2>
               <p className="text-slate-500 text-lg leading-relaxed">{content.about_description}</p>
               
               <div className="grid grid-cols-2 gap-4 pt-4">
                  <div className="flex items-center gap-3 p-3 rounded-lg bg-slate-50">
                     <Users className="text-[#137fec] h-6 w-6" />
                     <div>
                        <div className="font-bold text-slate-900">{content.stats_experience}</div>
                        <div className="text-xs text-slate-500 uppercase">Years Exp.</div>
                     </div>
                  </div>
                  <div className="flex items-center gap-3 p-3 rounded-lg bg-slate-50">
                     <CheckCircle2 className="text-[#137fec] h-6 w-6" />
                     <div>
                        <div className="font-bold text-slate-900">Certified</div>
                        <div className="text-xs text-slate-500 uppercase">Professionals</div>
                     </div>
                  </div>
               </div>

               <Link href="/about">
                  <Button variant="link" className="text-[#137fec] font-bold pl-0 mt-2">
                     Read Our Full Story &rarr;
                  </Button>
               </Link>
            </div>
         </div>
      </section>

      {/* 3. SERVICES: Slate-50 Background */}
      <section className="py-24 bg-slate-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16 max-w-2xl mx-auto">
             <div className="text-[#137fec] font-bold uppercase tracking-widest text-xs mb-2">What We Do</div>
             <h2 className="text-3xl font-bold text-slate-900">Comprehensive Care Services</h2>
             <p className="text-slate-500 mt-4">Professional healthcare solutions tailored to your specific needs.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {services.map((s, i) => {
               const Icon = ICON_MAP[s.icon_name] || Activity;
               return (
                 <Card key={s.id} className="border-0 shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-2 group overflow-hidden">
                    <div className="h-1 bg-linear-to-r from-transparent via-[#137fec] to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                    <CardHeader>
                        <div className="h-12 w-12 rounded-lg bg-blue-50 text-[#137fec] flex items-center justify-center mb-2 group-hover:bg-[#137fec] group-hover:text-white transition-colors">
                            <Icon className="h-6 w-6" />
                        </div>
                        <CardTitle className="text-xl">{s.title}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-slate-500 line-clamp-3 leading-relaxed">{s.summary}</p>
                    </CardContent>
                    <CardFooter>
                        <Link href={`/services/${s.slug}`} className="text-sm font-bold text-[#137fec] flex items-center gap-1 opacity-100 group-hover:opacity-100 transition-all transform translate-y-2 group-hover:translate-y-0">
                            Learn More <ChevronRight className="h-3 w-3" />
                        </Link>
                    </CardFooter>
                 </Card>
               )
            })}
          </div>
        </div>
      </section>

      {/* 4. TRAINING: Dark Navy Background */}
      <section className="py-24 bg-[#111418] text-white relative overflow-hidden">
         {/* Background Pattern */}
         <div className="absolute inset-0 opacity-5 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>
         
         <div className="container mx-auto px-4 relative z-10">
            <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-6">
               <div>
                  <h2 className="text-3xl font-bold mb-2">Featured Training Programs</h2>
                  <p className="text-slate-400">Start your career in healthcare with our certified courses.</p>
               </div>
               <Link href="/training">
                  <Button className="bg-white text-[#111418] hover:bg-slate-200 font-bold">View All Courses</Button>
               </Link>
            </div>
            
            <div className="grid md:grid-cols-4 gap-6">
               {trainings.map(t => (
                  <Link key={t.id} href={`/training/${t.slug}`} className="group block">
                     <div className="bg-white/5 border border-white/10 rounded-2xl p-6 hover:bg-white/10 transition-all duration-300 hover:-translate-y-1 h-full flex flex-col">
                        <div className="mb-4">
                           <GraduationCap className="h-8 w-8 text-[#137fec] group-hover:scale-110 transition-transform" />
                        </div>
                        <h3 className="font-bold text-lg mb-2 group-hover:text-[#137fec] transition-colors">{t.title}</h3>
                        <p className="text-sm text-slate-400 line-clamp-3 mb-4 flex-1">{t.summary}</p>
                        <div className="flex items-center text-xs font-bold text-white group-hover:text-[#137fec] mt-auto">
                           Course Details <ArrowRight className="ml-2 h-3 w-3" />
                        </div>
                     </div>
                  </Link>
               ))}
            </div>
         </div>
      </section>

      {/* 5. EVENTS: White Background (LAST SECTION) */}
      <section className="py-24 bg-white">
         <div className="container mx-auto px-4">
            <div className="text-center mb-12">
               <h2 className="text-3xl font-bold text-slate-900">Upcoming Events</h2>
               <div className="w-16 h-1 bg-[#137fec] mx-auto mt-4 rounded-full"></div>
            </div>
            
            <div className="grid md:grid-cols-3 gap-8">
               {events.map(e => (
                  <div key={e.id} className="group bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden hover:shadow-xl transition-all duration-500 hover:-translate-y-1">
                     {/* Thumbnail with Zoom Effect */}
                     <div className="h-48 bg-slate-100 relative overflow-hidden">
                        {e.image_url ? (
                            <img 
                                src={e.image_url} 
                                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" 
                                alt={e.title} 
                            />
                        ) : (
                            <div className="w-full h-full flex items-center justify-center bg-slate-50">
                                <Calendar className="h-10 w-10 text-slate-300" />
                            </div>
                        )}
                        <div className="absolute top-4 left-4 bg-white/95 backdrop-blur-sm px-3 py-2 rounded-lg text-center shadow-sm min-w-15">
                           <div className="text-xs font-bold text-red-500 uppercase">{new Date(e.event_date).toLocaleString('default', { month: 'short' })}</div>
                           <div className="text-xl font-black text-slate-900">{new Date(e.event_date).getDate()}</div>
                        </div>
                     </div>
                     
                     <div className="p-6">
                        <h3 className="font-bold text-xl text-slate-900 mb-2 group-hover:text-[#137fec] transition-colors">{e.title}</h3>
                        <div className="flex flex-col gap-2 text-sm text-slate-500 mb-6">
                           <span className="flex items-center gap-2"><Clock className="h-4 w-4 text-[#137fec]"/> {new Date(e.event_date).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}</span>
                           <span className="flex items-center gap-2"><MapPin className="h-4 w-4 text-[#137fec]"/> {e.location}</span>
                        </div>
                        <Link href={`/events/${e.id}`}>
                           <Button variant="outline" className="w-full group-hover:bg-[#137fec] group-hover:text-white group-hover:border-[#137fec] transition-colors">
                              View Event Details
                           </Button>
                        </Link>
                     </div>
                  </div>
               ))}
            </div>
            
            <div className="text-center mt-12">
               <Link href="/events"><Button variant="link" className="text-slate-500">View Full Calendar</Button></Link>
            </div>
         </div>
      </section>
    </div>
  )
}

// ==========================================
// 2. MODERN DESIGN (Soft & Friendly)
// ==========================================
export const LayoutModern = ({ content, services, trainings, events }: HomeProps) => {
  return (
    <div className="flex flex-col min-h-screen bg-white font-sans">
       
       {/* 1. HERO: Split Screen Light Blue */}
       <section className="w-full py-16 md:py-24 bg-[#F0F9FF] overflow-hidden">
          <div className="container px-4 grid lg:grid-cols-2 gap-12 items-center">
             <div className="space-y-6 order-2 lg:order-1 animate-in slide-in-from-left duration-1000">
                <div className="inline-block px-4 py-1.5 rounded-full bg-white text-[#137fec] font-bold text-sm shadow-sm">
                   👋 Welcome to BoldHeart Care
                </div>
                <h1 className="text-5xl md:text-7xl font-black text-slate-900 tracking-tight leading-[1.1]">
                   {content.hero_title}
                </h1>
                <p className="text-xl text-slate-600 leading-relaxed max-w-lg">
                   {content.hero_subtitle}
                </p>
                <div className="flex gap-4 pt-4">
                   <Link href="/training"><Button className="h-14 px-8 rounded-full bg-[#137fec] text-lg shadow-lg shadow-blue-200 hover:shadow-blue-300 hover:-translate-y-1 transition-all">Get Started</Button></Link>
                   <Link href="/contact"><Button variant="outline" className="h-14 px-8 rounded-full border-2 text-lg hover:bg-white">Contact Us</Button></Link>
                </div>
             </div>
             <div className="order-1 lg:order-2 relative animate-in slide-in-from-right duration-1000">
                <div className="absolute inset-0 bg-[#137fec] rounded-[3rem] rotate-3 opacity-10 blur-xl"></div>
                <img 
                    src={content.hero_image_url} 
                    className="relative rounded-[3rem] shadow-2xl w-full object-cover h-125 hover:scale-[1.02] transition-transform duration-700" 
                    alt="Hero" 
                />
             </div>
          </div>
       </section>

       {/* 2. ABOUT: White */}
       <section className="py-24 bg-white">
          <div className="container px-4 text-center max-w-3xl mx-auto">
             <h2 className="text-4xl font-bold mb-6 text-slate-900">{content.about_title}</h2>
             <p className="text-slate-500 text-lg leading-relaxed mb-10">{content.about_description}</p>
             
             <div className="flex justify-center gap-4 md:gap-12">
                <div className="p-6 rounded-2xl bg-slate-50 w-40">
                    <div className="text-4xl font-black text-[#137fec]">{content.stats_experience}</div>
                    <div className="text-sm font-bold text-slate-400 mt-1">Years Exp.</div>
                </div>
                <div className="p-6 rounded-2xl bg-slate-50 w-40">
                    <div className="text-4xl font-black text-[#137fec]">{content.stats_satisfaction}</div>
                    <div className="text-sm font-bold text-slate-400 mt-1">Satisfaction</div>
                </div>
             </div>
          </div>
       </section>

       {/* 3. SERVICES: Blue-50 */}
       <section className="py-24 bg-blue-50/50">
          <div className="container px-4">
             <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-4">
                <h2 className="text-4xl font-bold max-w-md text-slate-900">Services tailored for you.</h2>
                <Link href="/services" className="text-[#137fec] font-bold hidden md:block hover:underline">View all services &rarr;</Link>
             </div>
             
             <div className="grid md:grid-cols-3 gap-6">
                {services.map((s, i) => {
                   const Icon = ICON_MAP[s.icon_name] || Activity;
                   return (
                      <div key={s.id} className={`p-8 rounded-3xl ${i === 1 ? 'bg-[#137fec] text-white shadow-xl scale-105' : 'bg-white text-slate-900 shadow-sm'} group hover:scale-105 transition-all duration-500 cursor-pointer`}>
                         <div className={`h-14 w-14 rounded-2xl flex items-center justify-center mb-6 ${i === 1 ? 'bg-white/20 text-white' : 'bg-blue-50 text-[#137fec]'}`}>
                            <Icon className="h-8 w-8" />
                         </div>
                         <h3 className="text-2xl font-bold mb-3">{s.title}</h3>
                         <p className={`mb-6 ${i === 1 ? 'text-blue-100' : 'text-slate-500'}`}>{s.summary}</p>
                         <div className="font-bold underline decoration-2 underline-offset-4 opacity-0 group-hover:opacity-100 transition-opacity">Learn more</div>
                      </div>
                   )
                })}
             </div>
          </div>
       </section>

       {/* 4. TRAINING: Slate-900 */}
       <section className="py-24 bg-slate-900 text-white">
          <div className="container px-4">
            <div className="grid lg:grid-cols-2 gap-16 items-center">
                <div>
                   <h3 className="text-3xl font-bold mb-6 flex items-center gap-3"><GraduationCap className="text-[#137fec] h-8 w-8"/> Top Courses</h3>
                   <p className="text-slate-400 mb-8 text-lg">Enhance your skills with our certified programs designed by industry experts.</p>
                   <Link href="/training">
                      <Button className="bg-[#137fec] hover:bg-white hover:text-[#137fec] font-bold rounded-full px-8">Browse Catalog</Button>
                   </Link>
                </div>
                
                <div className="space-y-4">
                   {trainings.slice(0, 3).map(t => (
                      <Link key={t.id} href={`/training/${t.slug}`} className="flex items-center gap-4 p-4 rounded-2xl bg-white/5 border border-white/5 hover:bg-white/10 hover:border-[#137fec]/50 transition-all">
                         <div className="h-12 w-12 rounded-xl bg-[#137fec]/20 text-[#137fec] flex items-center justify-center font-bold text-lg">
                            {t.title.charAt(0)}
                         </div>
                         <div>
                            <h4 className="font-bold text-white text-lg">{t.title}</h4>
                            <p className="text-xs text-slate-400">View Course Details</p>
                         </div>
                         <ArrowRight className="ml-auto text-slate-500 h-5 w-5" />
                      </Link>
                   ))}
                </div>
            </div>
          </div>
       </section>
       
       {/* 5. EVENTS: White (LAST SECTION) */}
       <section className="py-24 bg-white">
          <div className="container px-4">
             <div className="text-center mb-12">
                 <h2 className="text-3xl font-bold mb-4 text-slate-900">Community Events</h2>
                 <p className="text-slate-500">Join us for upcoming workshops and health fairs.</p>
             </div>
             
             <div className="grid md:grid-cols-3 gap-8">
                {events.map(e => (
                    <div key={e.id} className="group flex flex-col items-center text-center">
                        <div className="w-full h-56 rounded-[2rem] overflow-hidden mb-6 relative shadow-lg">
                             {e.image_url ? (
                                <img src={e.image_url} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                             ) : (
                                <div className="w-full h-full bg-slate-100 flex items-center justify-center"><Calendar className="h-12 w-12 text-slate-300"/></div>
                             )}
                             <div className="absolute top-4 right-4 bg-white px-3 py-2 rounded-xl font-bold shadow-md">
                                <span className="block text-xs text-slate-400 uppercase">{new Date(e.event_date).toLocaleString('default', { month: 'short' })}</span>
                                <span className="block text-xl text-[#137fec]">{new Date(e.event_date).getDate()}</span>
                             </div>
                        </div>
                        <h3 className="text-xl font-bold text-slate-900 mb-2 group-hover:text-[#137fec] transition-colors">{e.title}</h3>
                        <p className="text-slate-500 text-sm mb-4 line-clamp-2">{e.summary}</p>
                        <Link href={`/events/${e.slug}`} className="text-[#137fec] font-bold text-sm hover:underline">View Details</Link>
                    </div>
                ))}
             </div>
          </div>
       </section>
    </div>
  )
}

// ==========================================
// 3. BOLD DESIGN (High Contrast)
// ==========================================
export const LayoutBold = ({ content, services, trainings, events }: HomeProps) => {
  return (
    <div className="flex flex-col min-h-screen bg-[#020617] text-white font-sans">
       
       {/* 1. HERO: Dark with Right-Side Gradient */}
       <section className="relative h-screen min-h-150 flex items-center overflow-hidden">
          {/* Bg Image */}
          <div className="absolute inset-0">
             <img src={content.hero_image_url} className="w-full h-full object-cover opacity-40 animate-pulse duration-10000" alt="Hero" />
             {/* Gradient: Dark Left -> Clear Right */}
             <div className="absolute inset-0 bg-linear-to-r from-[#020617] via-[#020617]/90 to-transparent"></div>
          </div>
          
          <div className="container px-4 relative z-10">
             <div className="border-l-4 border-[#137fec] pl-8 py-2 animate-in slide-in-from-left duration-1000">
                 <h1 className="text-6xl md:text-9xl font-black uppercase tracking-tighter mb-6 leading-none text-white">
                    Dignified<br/>
                    <span className="text-transparent bg-clip-text bg-linear-to-r from-[#137fec] to-teal-400">Care.</span>
                 </h1>
                 <p className="text-xl md:text-2xl text-slate-400 max-w-xl mb-10 font-light">
                    {content.hero_subtitle}
                 </p>
                 <div className="flex flex-col sm:flex-row gap-0">
                    <Link href="/training"><Button className="h-16 px-10 bg-[#137fec] hover:bg-white hover:text-[#020617] text-lg font-bold uppercase tracking-wider rounded-none transition-colors">Start Training</Button></Link>
                    <Link href="/services"><Button variant="outline" className="h-16 px-10 border-white text-white hover:bg-white hover:text-black text-lg font-bold uppercase tracking-wider rounded-none transition-colors">Find Care</Button></Link>
                 </div>
             </div>
          </div>
       </section>

       {/* 2. ABOUT: Bright Blue Strip */}
       <section className="py-24 bg-[#137fec] text-white">
          <div className="container px-4 flex flex-col md:flex-row gap-16 items-center">
             <div className="flex-1">
                <h2 className="text-5xl font-black uppercase tracking-tighter mb-6">{content.about_title}</h2>
                <p className="text-blue-100 text-xl leading-relaxed">{content.about_description}</p>
             </div>
             <div className="flex gap-12 text-center bg-white/10 p-8 rounded-none backdrop-blur-md">
                <div><div className="text-6xl font-black">{content.stats_experience}</div><div className="text-sm uppercase font-bold tracking-widest mt-2">Years</div></div>
                <div><div className="text-6xl font-black">{content.stats_satisfaction}</div><div className="text-sm uppercase font-bold tracking-widest mt-2">Satisfaction</div></div>
             </div>
          </div>
       </section>

       {/* 3. SERVICES: Darkest Black */}
       <section className="py-24 bg-[#0B1121]">
          <div className="container px-4">
             <div className="flex items-center gap-4 mb-16 border-b border-white/10 pb-6">
                 <Activity className="h-8 w-8 text-[#137fec]" />
                 <h2 className="text-4xl font-black uppercase tracking-wider">Our Services</h2>
             </div>
             
             <div className="grid md:grid-cols-3 gap-8">
                {services.map(s => {
                   const Icon = ICON_MAP[s.icon_name] || Activity;
                   return (
                      <div key={s.id} className="bg-[#1e293b] p-10 hover:bg-[#137fec] group transition-colors duration-300 cursor-pointer">
                         <Icon className="h-16 w-16 text-slate-500 group-hover:text-white mb-8 transition-colors" />
                         <h3 className="text-3xl font-bold mb-4 text-white">{s.title}</h3>
                         <p className="text-slate-400 group-hover:text-blue-100 text-lg">{s.summary}</p>
                      </div>
                   )
                })}
             </div>
          </div>
       </section>

       {/* 4. TRAINING: Light Gray */}
       <section className="py-24 bg-slate-100 text-slate-900">
          <div className="container px-4">
             <div className="flex flex-col md:flex-row gap-12">
                 <div className="w-full md:w-1/3">
                    <h2 className="text-5xl font-black uppercase tracking-tighter mb-6 text-[#111418]">Training<br/><span className="text-[#137fec]">Academy</span></h2>
                    <p className="text-slate-500 text-lg mb-8">Join the elite. Get certified.</p>
                    <Link href="/training"><Button size="lg" className="bg-[#111418] text-white hover:bg-[#137fec] rounded-none px-8 h-14 uppercase font-bold">View All</Button></Link>
                 </div>
                 
                 <div className="w-full md:w-2/3 grid gap-6">
                    {trainings.map(t => (
                        <Link key={t.id} href={`/training/${t.slug}`} className="group flex items-center justify-between bg-white p-6 shadow-sm hover:shadow-xl transition-all hover:-translate-x-2">
                           <div>
                               <h3 className="text-2xl font-bold group-hover:text-[#137fec] transition-colors">{t.title}</h3>
                               <p className="text-slate-500">{t.summary}</p>
                           </div>
                           <ArrowRight className="h-8 w-8 text-slate-300 group-hover:text-[#137fec]" />
                        </Link>
                    ))}
                 </div>
             </div>
          </div>
       </section>

       {/* 5. EVENTS: White (LAST SECTION) */}
       <section className="py-24 bg-white text-slate-900">
          <div className="container px-4">
             <div className="mb-12">
                <h2 className="text-4xl font-black uppercase tracking-wider mb-2">Upcoming Events</h2>
                <div className="h-2 w-24 bg-[#137fec]"></div>
             </div>
             
             <div className="grid md:grid-cols-3 gap-8">
                {events.map(e => (
                   <div key={e.id} className="flex flex-col gap-4 group">
                      <div className="h-64 w-full bg-slate-100 overflow-hidden relative grayscale group-hover:grayscale-0 transition-all duration-700">
                         {e.image_url && <img src={e.image_url} className="w-full h-full object-cover" />}
                         <div className="absolute bottom-0 left-0 bg-[#137fec] text-white px-4 py-3">
                            <span className="block text-2xl font-black">{new Date(e.event_date).getDate()}</span>
                            <span className="block text-xs font-bold uppercase">{new Date(e.event_date).toLocaleString('default', { month: 'short' })}</span>
                         </div>
                      </div>
                      <div>
                         <h4 className="text-2xl font-bold mb-2 group-hover:text-[#137fec] transition-colors">{e.title}</h4>
                         <div className="flex items-center gap-4 text-sm font-bold text-slate-400 uppercase tracking-wider">
                            <span>{new Date(e.event_date).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}</span>
                            <span>•</span>
                            <span>{e.location}</span>
                         </div>
                      </div>
                   </div>
                ))}
             </div>
          </div>
       </section>
    </div>
  )
}