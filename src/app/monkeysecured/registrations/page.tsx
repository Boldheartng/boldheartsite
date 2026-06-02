'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/utils/supabase/client'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { 
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow 
} from "@/components/ui/table"
import { 
  Download, Search, Loader2, Eye, RefreshCw, XCircle, Filter, Calendar, GraduationCap, Monitor, Building, Users, Ticket
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { toast } from 'sonner'

// --- CUSTOM MODAL COMPONENT ---
function ViewModal({ isOpen, onClose, data }: { isOpen: boolean; onClose: () => void; data: any }) {
  if (!isOpen || !data) return null
  const event = data.events;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]">
        <div className="bg-slate-50 px-6 py-4 border-b flex justify-between items-center shrink-0">
          <h3 className="font-bold text-lg text-slate-800">Registration Details</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-red-500 transition-colors">
            <XCircle className="h-6 w-6" />
          </button>
        </div>
        
        <div className="p-6 space-y-6 overflow-y-auto">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-2xl font-bold text-slate-900">{data.full_name}</p>
              <p className="text-slate-500 text-sm">Registered on {new Date(data.created_at).toLocaleDateString()}</p>
            </div>
            <Badge className={
                data.status === 'Approved' ? 'bg-green-100 text-green-700 hover:bg-green-100' : 
                data.status === 'Rejected' ? 'bg-red-100 text-red-700 hover:bg-red-100' : 
                'bg-blue-100 text-blue-700 hover:bg-blue-100'
              }>
              {data.status || 'Confirmed'}
            </Badge>
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Email Address</label>
              <p className="font-medium text-slate-700 break-all">{data.email}</p>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Phone Number</label>
              <p className="font-medium text-slate-700">{data.phone || 'N/A'}</p>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Ticket Code</label>
              <p className="font-mono font-bold text-[#137fec]">{data.ticket_code}</p>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Job Title</label>
              <p className="font-medium text-slate-700">{data.job_title || 'N/A'}</p>
            </div>
          </div>

          <div className="bg-slate-50 p-4 rounded-lg border border-slate-100 space-y-3">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Activity Details</label>
            <div className="space-y-2">
              <p className="font-bold text-slate-800 text-lg leading-tight">{event?.title}</p>
              <div className="flex flex-wrap gap-2">
                <Badge variant="outline" className="bg-white text-[10px] uppercase font-bold">{event?.activity_type}</Badge>
                <Badge variant="outline" className="bg-white text-[10px] uppercase font-bold">{event?.delivery_method}</Badge>
                <Badge variant="outline" className="bg-white text-[10px] uppercase font-bold">{event?.duration}</Badge>
              </div>
            </div>
          </div>
        </div>
        
        <div className="bg-slate-50 px-6 py-4 border-t flex justify-end shrink-0">
          <Button onClick={onClose} variant="outline">Close Window</Button>
        </div>
      </div>
    </div>
  )
}

export default function RegistrationManager() {
  const supabase = createClient()
  const [loading, setLoading] = useState(true)
  const [regs, setRegs] = useState<any[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [activeTab, setActiveTab] = useState('all') 
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [selectedReg, setSelectedReg] = useState<any>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)

  const fetchRegistrations = async () => {
    setLoading(true)
    // FIXED: Changed table to 'event_registrations'
    const { data, error } = await supabase
      .from('event_registrations') 
      .select('*, events(*)')
      .order('created_at', { ascending: false })

    if (error) {
      toast.error("Failed to load registrations: " + error.message)
    } else {
      setRegs(data || [])
    }
    setLoading(false)
  }

  useEffect(() => { fetchRegistrations() }, [])

  const handleStatusChange = async (id: string, newStatus: string) => {
    // FIXED: Changed table to 'event_registrations'
    const { error } = await supabase
      .from('event_registrations') 
      .update({ status: newStatus })
      .eq('id', id)

    if (error) {
      toast.error("Failed to update status")
    } else {
      setRegs(prev => prev.map(r => r.id === id ? { ...r, status: newStatus } : r))
      toast.success(`Status updated to ${newStatus}`)
    }
  }

  const filteredRegs = regs.filter(r => {
    const matchesSearch = (r.full_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                          (r.email || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                          (r.ticket_code || '').toLowerCase().includes(searchTerm.toLowerCase())
    
    let matchesTab = true
    if (activeTab === 'training') matchesTab = r.events?.activity_type === 'Training'
    if (activeTab === 'certification') matchesTab = r.events?.activity_type === 'Certification'
    if (activeTab === 'event') matchesTab = r.events?.activity_type === 'Event'

    let matchesDate = true
    const regDate = new Date(r.created_at)
    if (startDate) matchesDate = matchesDate && regDate >= new Date(startDate)
    if (endDate) {
        const end = new Date(endDate)
        end.setHours(23, 59, 59, 999)
        matchesDate = matchesDate && regDate <= end
    }

    return matchesSearch && matchesTab && matchesDate
  })

  const exportToCSV = () => {
    if (filteredRegs.length === 0) return toast.error("No data to export")
    const headers = ["Date", "Ticket", "Name", "Email", "Activity", "Type", "Format", "Status"]
    const csvContent = [
      headers.join(","), 
      ...filteredRegs.map(r => [
        new Date(r.created_at).toLocaleDateString(),
        r.ticket_code,
        `"${r.full_name}"`,
        r.email,
        `"${r.events?.title}"`,
        r.events?.activity_type,
        r.events?.delivery_method,
        r.status || 'Confirmed'
      ].join(","))
    ].join("\n")

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.setAttribute("href", url)
    link.setAttribute("download", `BoldHeart_Participants_${new Date().toISOString().split('T')[0]}.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    toast.success("Export complete")
  }

  if (loading) return <div className="p-20 text-center"><Loader2 className="h-8 w-8 animate-spin mx-auto text-[#137fec]"/></div>

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-20 p-4 md:p-0">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b pb-6">
        <div>
          <h1 className="text-3xl font-black text-[#111418]">Registrations</h1>
          <p className="text-slate-500 text-sm mt-1">Monitor participant enrollment across all activities.</p>
        </div>
        <div className="flex gap-2">
            <Button onClick={fetchRegistrations} variant="outline" size="sm"><RefreshCw className="h-4 w-4 mr-2"/> Refresh</Button>
            <Button onClick={exportToCSV} className="bg-green-600 hover:bg-green-700 text-white font-bold size-sm">
              <Download className="mr-2 h-4 w-4" /> Export CSV
            </Button>
        </div>
      </div>

      <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-3 shadow-sm">
        <div className="flex flex-col md:flex-row gap-3">
            <div className="flex bg-white rounded-lg p-1 border shadow-sm w-full md:w-auto overflow-x-auto">
                {['all', 'training', 'certification', 'event'].map((tab) => (
                  <button 
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`px-4 py-2 text-[10px] font-black uppercase rounded-md transition-all whitespace-nowrap ${activeTab === tab ? 'bg-slate-900 text-white shadow' : 'text-slate-500 hover:bg-slate-50'}`}
                  >
                    {tab}
                  </button>
                ))}
            </div>

            <div className="flex items-center gap-2 bg-white p-1 rounded-lg border shadow-sm px-3 flex-1 overflow-hidden">
                <span className="text-[10px] font-bold text-slate-400 uppercase shrink-0">From:</span>
                <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="text-xs border-none focus:ring-0 text-slate-700 font-medium" />
                <div className="w-px h-4 bg-slate-200 mx-1 shrink-0"></div>
                <span className="text-[10px] font-bold text-slate-400 uppercase shrink-0">To:</span>
                <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="text-xs border-none focus:ring-0 text-slate-700 font-medium" />
                {(startDate || endDate) && (
                    <button onClick={() => { setStartDate(''); setEndDate('') }} className="ml-auto text-[10px] text-red-500 font-bold hover:underline">CLEAR</button>
                )}
            </div>
        </div>

        <div className="relative w-full">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <Input 
              placeholder="Search by name, email, or ticket code..." 
              className="pl-10 h-10 border-slate-200 bg-white rounded-lg text-sm"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
        </div>
      </div>

      <Card className="overflow-hidden shadow-sm border-slate-200 rounded-xl">
        <Table>
          <TableHeader className="bg-slate-50/50">
            <TableRow>
              <TableHead className="w-36 font-bold text-xs uppercase text-slate-400">Date/Ticket</TableHead>
              <TableHead className="font-bold text-xs uppercase text-slate-400">Participant</TableHead>
              <TableHead className="font-bold text-xs uppercase text-slate-400">Activity & Type</TableHead>
              <TableHead className="font-bold text-xs uppercase text-slate-400">Status</TableHead>
              <TableHead className="text-right font-bold text-xs uppercase text-slate-400">View</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredRegs.map((r) => (
              <TableRow key={r.id} className="hover:bg-slate-50 transition-colors group">
                <TableCell>
                  <div className="text-xs font-bold text-slate-700">{new Date(r.created_at).toLocaleDateString()}</div>
                  <div className="flex items-center gap-1 text-[10px] text-[#137fec] font-mono font-bold mt-0.5">
                    <Ticket className="h-3 w-3" /> {r.ticket_code}
                  </div>
                </TableCell>
                <TableCell>
                  <div className="font-bold text-sm text-[#111418] leading-tight">{r.full_name}</div>
                  <div className="text-xs text-slate-500 line-clamp-1">{r.email}</div>
                </TableCell>
                <TableCell>
                   <div className="flex flex-col items-start gap-1">
                     <span className="text-[9px] font-black bg-blue-50 text-[#137fec] px-1.5 py-0.5 rounded border border-blue-100 flex items-center gap-1 uppercase">
                        {r.events?.activity_type === 'Training' ? <GraduationCap className="h-2.5 w-2.5"/> : <Calendar className="h-2.5 w-2.5"/>}
                        {r.events?.activity_type}
                     </span>
                     <span className="text-sm font-bold text-slate-700 line-clamp-1 leading-tight">
                       {r.events?.title}
                     </span>
                     <div className="flex items-center gap-1 text-[9px] text-slate-400 font-bold uppercase tracking-tighter">
                        {r.events?.delivery_method === 'Online' ? <Monitor className="h-2.5 w-2.5"/> : <Building className="h-2.5 w-2.5"/>}
                        {r.events?.delivery_method} • {r.events?.duration}
                     </div>
                   </div>
                </TableCell>
                <TableCell>
                  <select 
                    value={r.status || 'Registered'}
                    onChange={(e) => handleStatusChange(r.id, e.target.value)}
                    className={`text-[10px] font-black border-none rounded px-2 py-1 cursor-pointer focus:ring-1 transition-all uppercase ${
                      r.status === 'Approved' ? 'bg-green-100 text-green-700' :
                      r.status === 'Rejected' ? 'bg-red-100 text-red-700' :
                      'bg-blue-50 text-blue-700'
                    }`}
                  >
                    <option value="Registered">Registered</option>
                    <option value="Approved">Approved</option>
                    <option value="Rejected">Rejected</option>
                  </select>
                </TableCell>
                <TableCell className="text-right">
                  <Button 
                    size="sm" 
                    variant="ghost" 
                    className="h-8 w-8 p-0 text-slate-400 hover:text-[#137fec]"
                    onClick={() => { setSelectedReg(r); setIsModalOpen(true); }}
                  >
                    <Eye className="h-4 w-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>

      <ViewModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} data={selectedReg} />
    </div>
  )
}