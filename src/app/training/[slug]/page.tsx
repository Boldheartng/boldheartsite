import { createClient } from '@/utils/supabase/server'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { 
  Calendar, Clock, MapPin, CheckCircle2, 
  ArrowLeft, BookOpen, Users, ArrowRight, Star, List
} from 'lucide-react'

// Force dynamic rendering
export const revalidate = 0;

export default async function TrainingDetailsPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  
  const supabase = await createClient()

  // 1. Fetch THIS Training Data
  const { data: training, error } = await supabase
    .from('trainings')
    .select(`
      *,
      activity_categories (name),
      events (
        id,
        event_date,
        location,
        price,
        status
      )
    `)
    .eq('slug', slug)
    .single()

  if (error || !training) {
    return notFound()
  }

  // 2. Fetch 3 GLOBAL Upcoming Sessions (Right Column)
  const { data: globalUpcoming } = await supabase
    .from('events')
    .select('id, title, event_date, location, status')
    .gt('event_date', new Date().toISOString())
    .order('event_date', { ascending: true })
    .limit(3)

  // 3. Fetch 4 Recent Past Events (New Bottom Section)
  const { data: recentEvents } = await supabase
    .from('events')
    .select('id, title, event_date, location, image_url')
    .lt('event_date', new Date().toISOString())
    .order('event_date', { ascending: false })
    .limit(4)

  // Helper to safely parse JSONB or use defaults
  const learningOutcomes = Array.isArray(training.learning_outcomes) 
      ? training.learning_outcomes 
      : ['Comprehensive clinical knowledge', 'Hands-on skills practice', 'Certification of completion'];
      
  const curriculumModules = Array.isArray(training.curriculum) ? training.curriculum : [];

  return (
    <div className="min-h-screen bg-[#FBFBFC] font-sans pb-20">
      
      {/* --- HERO SECTION --- */}
      <div className="relative bg-[#0b0d10] text-white overflow-hidden">
        {training.image_url && (
            <div className="absolute inset-0 opacity-40 bg-cover bg-center" style={{backgroundImage: `url('${training.image_url}')`}}></div>
        )}
        <div className="absolute inset-0 bg-linear-to-t from-[#0b0d10] via-[#0b0d10]/80 to-transparent"></div>

        <div className="relative z-10 container mx-auto px-4 pt-32 pb-20 max-w-6xl">
           <Link href="/training" className="inline-flex items-center text-slate-400 hover:text-white mb-6 text-sm font-bold transition-colors">
             <ArrowLeft className="mr-2 h-4 w-4" /> Back to Directory
           </Link>

           <div className="flex flex-wrap gap-3 mb-6">
              <Badge className="bg-[#137fec] text-white border-none px-3 py-1 rounded-full uppercase tracking-widest text-[10px] font-black">
                {training.activity_categories?.name || 'Training'}
              </Badge>
              {training.duration && (
                <Badge variant="outline" className="text-slate-300 border-slate-700 uppercase tracking-widest text-[10px] font-bold">
                   <Clock className="w-3 h-3 mr-1" /> {training.duration}
                </Badge>
              )}
           </div>

           <h1 className="text-3xl md:text-5xl lg:text-6xl font-black mb-6 leading-tight max-w-4xl">
             {training.title}
           </h1>
           
           <p className="text-xl text-slate-300 max-w-2xl leading-relaxed">
             {training.summary}
           </p>
        </div>
      </div>

      {/* --- MAIN CONTENT GRID --- */}
      <div className="container mx-auto px-4 -mt-10 relative z-20 max-w-6xl">
        <div className="grid lg:grid-cols-3 gap-10">
            
            {/* LEFT COLUMN: Course Details */}
            <div className="lg:col-span-2 space-y-10">
                
                {/* 1. Overview Card */}
                <Card className="p-8 border-none shadow-xl bg-white rounded-[2rem]">
                    <h2 className="text-2xl font-black text-[#111418] mb-6 flex items-center gap-3">
                        <BookOpen className="h-6 w-6 text-[#137fec]" /> Program Overview
                    </h2>
                    
                    {training.description || training.long_description ? (
                         <div 
                            className="prose prose-slate max-w-none prose-headings:font-bold prose-headings:text-[#111418] prose-p:text-slate-600 prose-li:text-slate-600"
                            dangerouslySetInnerHTML={{ __html: training.long_description || training.description }} 
                        />
                    ) : (
                        <p className="text-slate-500 italic">No detailed description available.</p>
                    )}
                </Card>

                                {/* --- NEW: CURRICULUM SECTION --- */}
                {(training.show_curriculum && curriculumModules.length > 0) && (
                    <div className="bg-white rounded-[2rem] p-8 border border-slate-100 shadow-sm">
                        <h3 className="text-xl font-black text-[#111418] mb-6 flex items-center gap-2">
                            <List className="h-6 w-6 text-[#137fec]" /> Course Curriculum
                        </h3>
                        <div className="space-y-4">
                            {curriculumModules.map((mod: any, i: number) => (
                                <div key={i} className="flex gap-4 p-4 rounded-xl bg-slate-50 border border-slate-100">
                                    <div className="h-10 w-10 shrink-0 bg-blue-100 text-[#137fec] rounded-lg flex items-center justify-center font-black">
                                        {i + 1}
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-[#111418]">{mod.title}</h4>
                                        {mod.desc && <p className="text-sm text-slate-500 mt-1">{mod.desc}</p>}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* 2. Key Takeaways */}
                {(training.show_learning_outcomes || learningOutcomes.length > 0) && (
                    <div className="bg-[#F0F7FF] rounded-[2rem] p-8 border border-blue-100">
                        <h3 className="text-xl font-black text-[#111418] mb-6">What You Will Learn</h3>
                        <div className="grid md:grid-cols-2 gap-4">
                            {learningOutcomes.map((item: string, i: number) => (
                                <div key={i} className="flex items-start gap-3 bg-white p-4 rounded-xl border border-blue-50 shadow-sm">
                                    <CheckCircle2 className="h-5 w-5 text-[#137fec] shrink-0 mt-0.5" />
                                    <span className="text-sm font-bold text-slate-700">{item}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                
                {/* 3. Instructor */}
                {training.show_instructor && training.instructor_name && (
                    <div className="bg-white rounded-[2rem] p-8 border border-slate-100 shadow-sm flex items-center gap-6">
                        <div className="h-20 w-20 bg-slate-100 rounded-full overflow-hidden shrink-0">
                            {training.instructor_image ? (
                                <img src={training.instructor_image} className="w-full h-full object-cover" alt={training.instructor_name} />
                            ) : (
                                <Users className="h-10 w-10 text-slate-300 m-5" />
                            )}
                        </div>
                        <div>
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Lead Instructor</p>
                            <h4 className="text-lg font-black text-[#111418]">{training.instructor_name}</h4>
                            <p className="text-sm text-[#137fec] font-bold">{training.instructor_title}</p>
                        </div>
                    </div>
                )}

                {/* --- REGISTRATION CTA BUTTON --- */}
                {training.registration_button_text && training.registration_button_link && (
                    <div className="pt-8 border-t border-slate-200 flex justify-center">
                        <Link href={training.registration_button_link} target="_blank" rel="noopener noreferrer" className="w-full">
                            <Button className="w-full bg-[#137fec] hover:bg-blue-600 text-white font-bold h-14 rounded-xl shadow-xl shadow-blue-200 hover:-translate-y-1 transition-all text-sm uppercase tracking-wider">
                                {training.registration_button_text} <ArrowRight className="ml-3 h-5 w-5" />
                            </Button>
                        </Link>
                    </div>
                )}

            </div>

            {/* RIGHT COLUMN: Schedule & Actions */}
            <div className="lg:col-span-1 space-y-6">
                
                {/* Sticky Booking Widget */}
                <div className="sticky top-24">
                    <div className="bg-[#111418] text-white p-8 rounded-[2rem] shadow-2xl relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-32 bg-[#137fec] rounded-full blur-[80px] opacity-20 pointer-events-none"></div>
                        
                        <h3 className="text-xl font-black mb-6 flex items-center gap-2">
                           <Calendar className="h-5 w-5 text-[#137fec]" /> Upcoming Sessions
                        </h3>

                        {globalUpcoming && globalUpcoming.length > 0 ? (
                            <div className="space-y-4">
                                {globalUpcoming.map((event: any) => (
                                    <div key={event.id} className="bg-white/10 border border-white/10 p-4 rounded-xl hover:bg-white/15 transition-colors">
                                        <div className="flex justify-between items-start mb-2">
                                            <div className="font-bold text-sm line-clamp-1 text-white">{event.title}</div>
                                            <Badge className="bg-[#137fec] hover:bg-blue-600 text-[10px] uppercase shrink-0">{event.status || 'Open'}</Badge>
                                        </div>
                                        <div className="flex items-center gap-2 text-xs text-slate-400 mb-3">
                                            <Calendar className="h-3 w-3" /> {new Date(event.event_date).toLocaleDateString()}
                                        </div>
                                        <div className="flex items-center gap-2 text-xs text-slate-400 mb-3">
                                            <MapPin className="h-3 w-3" /> {event.location || 'Location TBA'}
                                        </div>
                                        <Link href={`/events/${event.id}`}>
                                            <Button className="w-full bg-white text-black hover:bg-slate-200 font-bold h-9 rounded-lg text-xs uppercase tracking-wider">
                                                View Details <ArrowRight className="ml-1 h-3 w-3"/>
                                            </Button>
                                        </Link>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-10 bg-white/5 rounded-2xl border border-white/10">
                                <Calendar className="h-10 w-10 text-slate-500 mx-auto mb-3" />
                                <p className="text-slate-400 font-medium">No sessions scheduled.</p>
                            </div>
                        )}

                        <div className="mt-8 pt-8 border-t border-white/10">
                            <h4 className="font-bold text-sm text-slate-400 uppercase tracking-widest mb-4">Need Group Training?</h4>
                            <p className="text-xs text-slate-500 mb-4">We can bring this training to your hospital or facility for groups of 10+.</p>
                            <Link href="/contact">
                            <Button variant="outline" className="w-full border-slate-700 text-slate-800 hover:bg-blue-600 hover:text-white hover:border-blue-600 transition-all">
                                <Users className="mr-2 h-4 w-4" /> Corporate Inquiry
                            </Button>
                            </Link>
                        </div>
                    </div>
                </div>

            </div>
        </div>

        {/* --- NEW SECTION: RECENT ACTIVITY --- */}
        {recentEvents && recentEvents.length > 0 && (
          <div className="mt-20">
            <h2 className="text-2xl font-black text-[#111418] mb-8 flex items-center gap-2">
               <Star className="h-6 w-6 text-yellow-500 fill-yellow-500" /> Recent Activity
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
               {recentEvents.map((evt: any) => (
                  <Card key={evt.id} className="border-none shadow-sm rounded-2xl overflow-hidden hover:shadow-lg transition-all group bg-white">
                      <div className="h-32 bg-slate-100 relative">
                         {evt.image_url ? (
                            <img src={evt.image_url} alt={evt.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                         ) : (
                            <div className="w-full h-full bg-slate-200 flex items-center justify-center text-slate-400"><Calendar className="h-8 w-8" /></div>
                         )}
                         <div className="absolute bottom-2 left-2 bg-black/60 backdrop-blur-md text-white px-2 py-1 rounded text-[10px] font-bold uppercase">
                            Past Event
                         </div>
                      </div>
                      <div className="p-4">
                         <h4 className="font-bold text-sm text-[#111418] mb-1 line-clamp-1">{evt.title}</h4>
                         <p className="text-xs text-slate-500 mb-2">{new Date(evt.event_date).toLocaleDateString()}</p>
                         <Link href={`/events/${evt.id}`}>
                            <span className="text-[10px] font-black text-[#137fec] uppercase tracking-wider hover:underline">View Recap</span>
                         </Link>
                      </div>
                  </Card>
               ))}
            </div>
          </div>
        )}

      </div>
    </div>
  )
}