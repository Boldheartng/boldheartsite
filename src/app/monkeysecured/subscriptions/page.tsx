'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/utils/supabase/client'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Loader2, Trash2, Mail, Calendar, Download } from 'lucide-react'
import { toast } from 'sonner'
// import { format } from 'date-fns' // Ensure you have this or use standard JS Date

export default function AdminSubscriptions() {
  const supabase = createClient()
  const [subs, setSubs] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  // Fetch Subscriptions
  const fetchSubs = async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('subscriptions')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
        console.error(error)
        toast.error('Failed to load subscriptions')
    } else {
        setSubs(data || [])
    }
    setLoading(false)
  }

  useEffect(() => {
    fetchSubs()
  }, [])

  // Delete Subscription
  const handleDelete = async (id: string, email: string) => {
    if (!confirm(`Are you sure you want to remove ${email}?`)) return

    const { error } = await supabase
        .from('subscriptions')
        .delete()
        .eq('id', id)

    if (error) {
        toast.error('Failed to delete')
    } else {
        toast.success('Subscriber removed')
        fetchSubs()
    }
  }

  // Export to CSV
  const handleExport = () => {
    const csvContent = "data:text/csv;charset=utf-8," 
        + "Email,Date Subscribed\n"
        + subs.map(row => `${row.email},${new Date(row.created_at).toLocaleDateString()}`).join("\n")
    
    const encodedUri = encodeURI(csvContent)
    const link = document.createElement("a")
    link.setAttribute("href", encodedUri)
    link.setAttribute("download", "subscribers.csv")
    document.body.appendChild(link)
    link.click()
  }

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-20">
      
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black text-[#111418]">Newsletter Subscribers</h1>
          <p className="text-slate-500">Manage the community members who signed up for updates.</p>
        </div>
        <div className="flex gap-3">
             <div className="bg-blue-50 text-[#137fec] px-4 py-2 rounded-lg font-bold">
                Total: {subs.length}
             </div>
             <Button onClick={handleExport} variant="outline">
                <Download className="mr-2 h-4 w-4" /> Export CSV
             </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
            <CardTitle>Recent Subscribers</CardTitle>
        </CardHeader>
        <CardContent>
            {loading ? (
                <div className="text-center py-10 text-slate-500">
                    <Loader2 className="h-8 w-8 animate-spin mx-auto mb-2" />
                    Loading list...
                </div>
            ) : subs.length === 0 ? (
                <div className="text-center py-10 text-slate-500">
                    No subscribers yet.
                </div>
            ) : (
                <div className="relative w-full overflow-auto">
                    <table className="w-full caption-bottom text-sm text-left">
                        <thead className="[&_tr]:border-b">
                            <tr className="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted">
                                <th className="h-12 px-4 align-middle font-medium text-muted-foreground">Email Address</th>
                                <th className="h-12 px-4 align-middle font-medium text-muted-foreground">Date Joined</th>
                                <th className="h-12 px-4 align-middle font-medium text-muted-foreground text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="[&_tr:last-child]:border-0">
                            {subs.map((sub) => (
                                <tr key={sub.id} className="border-b transition-colors hover:bg-slate-50">
                                    <td className="p-4 align-middle font-medium text-[#111418]">
                                        <div className="flex items-center gap-2">
                                            <Mail className="h-4 w-4 text-slate-400" />
                                            {sub.email}
                                        </div>
                                    </td>
                                    <td className="p-4 align-middle text-slate-500">
                                        <div className="flex items-center gap-2">
                                            <Calendar className="h-4 w-4 text-slate-400" />
                                            {new Date(sub.created_at).toLocaleDateString()}
                                            <span className="text-xs text-slate-400">
                                                {new Date(sub.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="p-4 align-middle text-right">
                                        <Button 
                                            size="sm" 
                                            variant="ghost" 
                                            className="text-red-500 hover:text-red-700 hover:bg-red-50"
                                            onClick={() => handleDelete(sub.id, sub.email)}
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </CardContent>
      </Card>
    </div>
  )
}