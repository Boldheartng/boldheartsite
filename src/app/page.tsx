import { createClient } from '@/utils/supabase/server'
import { LayoutClassic, LayoutModern, LayoutBold } from '@/components/home/HomeLayouts'

// Force dynamic rendering so Admin changes show instantly
export const revalidate = 0; 
const MASTER_ID = '00000000-0000-0000-0000-000000000000';

export default async function HomePage() {
  const supabase = await createClient()

  // 1. FETCH ALL CONTENT
  const [homeRes, servicesRes, trainingRes, eventsRes] = await Promise.all([
    supabase.from('home_content').select('*').eq('id', MASTER_ID).single(), 
    supabase.from('services').select('*').eq('is_featured', true).limit(3).order('created_at', { ascending: false }),
    supabase.from('trainings').select('*').eq('is_featured', true).limit(4).order('created_at', { ascending: false }),
    supabase.from('events').select('*').eq('is_featured', true).limit(3).order('event_date', { ascending: true })
  ])

  // 2. PREPARE DATA
  const content = homeRes.data || {
    hero_title: "Compassionate Care.",
    hero_subtitle: "Setting the standard for elderly care.",
    hero_image_url: "https://images.unsplash.com/photo-1576765608535-5f04d1e3f289",
    hero_cta_text: "Register Now",
    layout_type: "classic" // Default fallback
  }

  const props = {
    content,
    services: servicesRes.data || [],
    trainings: trainingRes.data || [],
    events: eventsRes.data || []
  }

  // 3. RENDER SELECTED LAYOUT
  switch (content.layout_type) {
    case 'modern':
      return <LayoutModern {...props} />
    case 'bold':
      return <LayoutBold {...props} />
    case 'classic':
    default:
      return <LayoutClassic {...props} />
  }
}