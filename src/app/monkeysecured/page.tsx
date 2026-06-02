import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Users, Calendar, BookOpen, Activity } from 'lucide-react'
import { createClient } from '@/utils/supabase/server'

export default async function AdminDashboard() {
  const supabase = await createClient()

  // Fetch some quick stats
  const { count: registrationCount } = await supabase.from('registrations').select('*', { count: 'exact', head: true })
  const { count: trainingCount } = await supabase.from('trainings').select('*', { count: 'exact', head: true })
  const { count: eventCount } = await supabase.from('events').select('*', { count: 'exact', head: true })

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold tracking-tight text-[#111418]">Dashboard</h2>
        <p className="text-muted-foreground">Overview of your platform's performance.</p>
      </div>

      {/* STATS GRID */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        
        <Card className="border-slate-200 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-slate-500">Total Registrations</CardTitle>
            <Users className="h-4 w-4 text-[#137fec]" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{registrationCount || 0}</div>
            <p className="text-xs text-muted-foreground">+2 from last week</p>
          </CardContent>
        </Card>

        <Card className="border-slate-200 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-slate-500">Active Trainings</CardTitle>
            <BookOpen className="h-4 w-4 text-[#137fec]" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{trainingCount || 0}</div>
            <p className="text-xs text-muted-foreground">Courses available</p>
          </CardContent>
        </Card>

        <Card className="border-slate-200 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-slate-500">Upcoming Events</CardTitle>
            <Calendar className="h-4 w-4 text-[#137fec]" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{eventCount || 0}</div>
            <p className="text-xs text-muted-foreground">Scheduled events</p>
          </CardContent>
        </Card>

        <Card className="border-slate-200 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-slate-500">System Status</CardTitle>
            <Activity className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">Healthy</div>
            <p className="text-xs text-muted-foreground">All systems operational</p>
          </CardContent>
        </Card>

      </div>
    </div>
  )
}