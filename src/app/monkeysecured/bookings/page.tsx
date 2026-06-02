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
  Download, Search, Loader2, Eye, RefreshCw, XCircle, Briefcase, MessageSquare, Phone, Mail 
} from 'lucide-react'
import { toast } from 'sonner'

// --- VIEW DETAILS MODAL ---
function BookingModal({ isOpen, onClose, data }: { isOpen: boolean; onClose: () => void; data: any }) {
  if (!isOpen || !data) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Modal Header */}
        <div className="bg-slate-50 px-6 py-4 border-b flex justify-between items-center shrink-0">
          <h3 className="font-bold text-lg text-slate-800 flex items-center gap-2">
            <Briefcase className="h-5 w-5 text-[#137fec]"/> Service Request
          </h3>
          <button onClick={onClose} className="text-slate-400 hover:text-red-500 transition-colors">
            <XCircle className="h-6 w-6" />
          </button>
        </div>
        
        {/* Modal Body */}
        <div className="p-6 space-y-6 overflow-y-auto">
          
          <div className="flex justify-between items-start">
            <div>
                <p className="text-2xl font-bold text-slate-900">{data.full_name}</p>
                <p className="text-xs text-slate-500 mt-1">Requested on {new Date(data.created_at).toLocaleString()}</p>
            </div>
            <span className={`px-3 py-1 rounded-full text-xs font-bold capitalize border ${
                data.status === 'Confirmed' ? 'bg-green-50 text-green-700 border-green-200' : 
                data.status === 'Completed' ? 'bg-slate-100 text-slate-700 border-slate-200' : 
                'bg-yellow-50 text-yellow-700 border-yellow-200'
              }`}>
              {data.status}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded-lg border border-slate-100">
             <div className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-slate-400"/>
                <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase block">Email</label>
                    <p className="text-sm font-medium text-slate-700">{data.email}</p>
                </div>
             </div>
             <div className="flex items-center gap-3">
                <Phone className="h-4 w-4 text-slate-400"/>
                <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase block">Phone</label>
                    <p className="text-sm font-medium text-slate-700">{data.phone || 'N/A'}</p>
                </div>
             </div>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">Service Requested</label>
            <div className="font-bold text-lg text-[#137fec] border-l-4 border-[#137fec] pl-3 py-1 bg-blue-50/50">
                {data.service_name || 'General Inquiry'}
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-2">Customer Message</label>
            <div className="text-sm text-slate-700 bg-slate-50 p-4 rounded-lg border border-slate-200 leading-relaxed whitespace-pre-wrap">
                {data.message || 'No additional message provided.'}
            </div>
          </div>

        </div>
        
        <div className="bg-slate-50 px-6 py-4 border-t flex justify-end shrink-0">
          <Button onClick={onClose} variant="outline">Close Details</Button>
        </div>
      </div>
    </div>
  )
}

export default function BookingsManager() {
  const supabase = createClient()
  const [loading, setLoading] = useState(true)
  const [bookings, setBookings] = useState<any[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  
  // DATE RANGE STATE
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  
  const [selectedBooking, setSelectedBooking] = useState<any>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)

  const fetchBookings = async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('service_bookings')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      toast.error("Failed to load bookings")
    } else {
      setBookings(data || [])
    }
    setLoading(false)
  }

  useEffect(() => {
    fetchBookings()
  }, [])

  const handleStatusChange = async (id: string, newStatus: string) => {
    setBookings(prev => prev.map(b => b.id === id ? { ...b, status: newStatus } : b))
    
    const { error } = await supabase
      .from('service_bookings')
      .update({ status: newStatus })
      .eq('id', id)

    if (error) {
      toast.error("Failed to update status")
      fetchBookings() // Revert
    } else {
      toast.success(`Marked as ${newStatus}`)
    }
  }

  // UPDATED FILTER LOGIC (Includes Date Range)
  const filteredBookings = bookings.filter(b => {
    const matchesSearch = (b.full_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                          (b.service_name || '').toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesStatus = statusFilter === 'All' ? true : b.status === statusFilter

    // Date Logic
    let matchesDate = true
    const bookingDate = new Date(b.created_at)
    
    if (startDate) {
        matchesDate = matchesDate && bookingDate >= new Date(startDate)
    }
    if (endDate) {
        // We set the end date to the end of that day (23:59:59)
        const end = new Date(endDate)
        end.setHours(23, 59, 59, 999)
        matchesDate = matchesDate && bookingDate <= end
    }

    return matchesSearch && matchesStatus && matchesDate
  })

  const exportToCSV = () => {
    if (filteredBookings.length === 0) return toast.error("No data to export")
    const headers = ["Date", "Name", "Email", "Phone", "Service", "Status", "Message"]
    
    const csvContent = [
      headers.join(","), 
      ...filteredBookings.map(b => [
        new Date(b.created_at).toLocaleDateString(),
        `"${b.full_name}"`,
        b.email,
        b.phone,
        `"${b.service_name}"`,
        b.status,
        `"${(b.message || '').replace(/"/g, '""')}"` 
      ].join(","))
    ].join("\n")

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement("a")
    const url = URL.createObjectURL(blob)
    link.setAttribute("href", url)
    link.setAttribute("download", `Service_Bookings_${new Date().toISOString().split('T')[0]}.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    toast.success("Bookings downloaded!")
  }

  if (loading) return <div className="p-20 text-center"><Loader2 className="h-8 w-8 animate-spin mx-auto text-[#137fec]"/></div>

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-20">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b pb-6">
        <div>
          <h1 className="text-3xl font-black text-[#111418]">Service Inbox</h1>
          <p className="text-slate-500 text-sm mt-1">Manage incoming requests for Care & Services.</p>
        </div>
        <div className="flex gap-2">
            <Button onClick={fetchBookings} variant="outline" size="sm"><RefreshCw className="h-4 w-4 mr-2"/> Refresh</Button>
            <Button onClick={exportToCSV} className="bg-green-600 hover:bg-green-700 text-white font-bold size-sm shadow-md shadow-green-100">
              <Download className="mr-2 h-4 w-4" /> Export CSV
            </Button>
        </div>
      </div>

      {/* CONTROLS */}
      <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-3">
        
        {/* Top Row: Tabs + Dates */}
        <div className="flex flex-col md:flex-row gap-3">
             <div className="flex bg-white rounded-lg p-1 border shadow-sm w-full md:w-auto overflow-x-auto custom-scrollbar">
                {['All', 'Pending', 'Confirmed', 'Completed', 'Cancelled'].map((status) => (
                    <button 
                        key={status}
                        onClick={() => setStatusFilter(status)}
                        className={`px-3 py-2 text-xs font-bold rounded-md transition-all whitespace-nowrap ${
                            statusFilter === status 
                            ? 'bg-[#137fec] text-white shadow' 
                            : 'text-slate-500 hover:bg-blue-50'
                        }`}
                    >
                        {status.toUpperCase()}
                    </button>
                ))}
            </div>

            {/* DATE RANGE INPUTS */}
            <div className="flex items-center gap-2 bg-white p-1 rounded-lg border shadow-sm px-3 flex-1">
                <span className="text-xs font-bold text-slate-400 uppercase">From:</span>
                <input 
                    type="date" 
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="text-xs border-none focus:ring-0 text-slate-700 font-medium p-1 bg-transparent"
                />
                <div className="w-px h-4 bg-slate-200 mx-2"></div>
                <span className="text-xs font-bold text-slate-400 uppercase">To:</span>
                <input 
                    type="date" 
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="text-xs border-none focus:ring-0 text-slate-700 font-medium p-1 bg-transparent"
                />
                {(startDate || endDate) && (
                    <button onClick={() => { setStartDate(''); setEndDate('') }} className="ml-auto text-xs text-red-500 hover:underline">
                        Clear
                    </button>
                )}
            </div>
        </div>

        {/* Search */}
        <div className="relative w-full">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <Input 
              placeholder="Search by name or service..." 
              className="pl-10 h-9 border-slate-200 focus:border-[#137fec] bg-white rounded-lg text-xs"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
        </div>
      </div>

      {/* TABLE */}
      <Card className="overflow-hidden shadow-sm border-slate-200 rounded-xl">
        <Table>
          <TableHeader className="bg-slate-50/50">
            <TableRow>
              {/* FIXED: w-32 instead of w-[120px] */}
              <TableHead className="w-32 font-bold text-xs uppercase text-slate-400">Date</TableHead>
              <TableHead className="font-bold text-xs uppercase text-slate-400">Customer</TableHead>
              <TableHead className="font-bold text-xs uppercase text-slate-400">Service Request</TableHead>
              <TableHead className="font-bold text-xs uppercase text-slate-400">Status</TableHead>
              <TableHead className="text-right font-bold text-xs uppercase text-slate-400">View</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredBookings.map((b) => (
              <TableRow key={b.id} className="hover:bg-slate-50 transition-colors group">
                <TableCell className="text-xs text-slate-500 font-medium">
                  {new Date(b.created_at).toLocaleDateString()}
                  <div className="text-[10px] text-slate-400">{new Date(b.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</div>
                </TableCell>
                <TableCell>
                  <div className="font-bold text-sm text-[#111418]">{b.full_name}</div>
                  <div className="text-xs text-slate-500">{b.email}</div>
                </TableCell>
                <TableCell>
                   <div className="flex flex-col gap-1">
                     <span className="text-sm font-bold text-[#137fec]">{b.service_name}</span>
                     <div className="flex items-center gap-1 text-xs text-slate-500">
                        <MessageSquare className="h-3 w-3" />
                        {/* FIXED: max-w-48 instead of max-w-[200px] */}
                        <span className="truncate max-w-48">{b.message ? b.message.substring(0, 30) + '...' : 'No message'}</span>
                     </div>
                   </div>
                </TableCell>
                <TableCell>
                  <select 
                    value={b.status || 'Pending'}
                    onChange={(e) => handleStatusChange(b.id, e.target.value)}
                    className={`text-xs font-bold border-none rounded px-2 py-1.5 cursor-pointer focus:ring-2 focus:ring-offset-1 focus:ring-blue-500 transition-all ${
                      b.status === 'Confirmed' ? 'bg-green-100 text-green-700' :
                      b.status === 'Completed' ? 'bg-slate-100 text-slate-700' :
                      b.status === 'Cancelled' ? 'bg-red-100 text-red-700' :
                      'bg-yellow-100 text-yellow-700'
                    }`}
                  >
                    <option value="Pending">Pending</option>
                    <option value="Confirmed">Confirmed</option>
                    <option value="Completed">Completed</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </TableCell>
                <TableCell className="text-right">
                  <Button 
                    size="sm" 
                    variant="ghost" 
                    className="h-8 w-8 p-0 hover:bg-white hover:shadow-sm text-slate-400 hover:text-[#137fec] border border-transparent hover:border-slate-200"
                    onClick={() => { setSelectedBooking(b); setIsModalOpen(true); }}
                  >
                    <Eye className="h-4 w-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
             {filteredBookings.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-20 text-slate-400">
                    <p className="font-medium">Inbox is empty.</p>
                  </TableCell>
                </TableRow>
              )}
          </TableBody>
        </Table>
      </Card>

      <BookingModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        data={selectedBooking} 
      />

    </div>
  )
}