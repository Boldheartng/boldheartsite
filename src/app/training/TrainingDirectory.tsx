'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { CheckCircle2, User, Laptop, Building2, CalendarDays, ArrowRight, MapPin, Filter } from 'lucide-react'

// Define types for our data
type Training = {
  id: string
  title: string
  slug: string
  description: string
  duration: string
  category: string
  format: string[]
  location: string
}

export function TrainingDirectory({ trainings }: { trainings: Training[] }) {
  const [selectedLocation, setSelectedLocation] = useState('All')

  // 1. Get Unique Locations from the data for the dropdown
  const uniqueLocations = ['All', ...Array.from(new Set(trainings.map(t => t.location).filter(Boolean)))]

  // 2. Define Categories
  const categories = ['Care Home Training', 'Specialist Care', 'Mandatory Compliance', 'Prof. Development']

  // 3. Filter Logic
  // We filter the entire list based on the selected location
  const filteredList = trainings.filter(t => 
    selectedLocation === 'All' || t.location === selectedLocation
  )

  // Helper for icons
  const getFormatIcon = (fmt: string) => {
    if (fmt === 'In-Person') return <User className="h-3 w-3" />
    if (fmt === 'Online') return <Laptop className="h-3 w-3" />
    return <Building2 className="h-3 w-3" />
  }

  const getFormatColor = (fmt: string) => {
    if (fmt === 'In-Person') return 'bg-green-100 text-green-700'
    if (fmt === 'Online') return 'bg-blue-100 text-blue-700'
    return 'bg-orange-100 text-orange-700'
  }

  return (
    <div className="container px-4 md:px-6 mx-auto py-12">
      <div className="flex flex-col lg:flex-row gap-8">
        
        {/* === SIDEBAR === */}
        <aside className="w-full lg:w-64 shrink-0 space-y-8">
          <div className="sticky top-24">
            
            {/* LOCATION FILTER (NEW) */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-4 mb-6">
                <div className="flex items-center gap-2 mb-3 px-1">
                    <Filter className="h-4 w-4 text-[#137fec]" />
                    <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Filter by Location</h3>
                </div>
                
                <Select onValueChange={setSelectedLocation} defaultValue="All">
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select Location" />
                  </SelectTrigger>
                  <SelectContent>
                    {uniqueLocations.map((loc) => (
                      <SelectItem key={loc} value={loc}>
                        {loc === 'All' ? 'All Locations' : loc}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
            </div>

            {/* Categories Navigation */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-4 mb-6">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 px-2">Categories</h3>
              <nav className="flex flex-col space-y-1">
                {categories.map((cat) => (
                  <Link key={cat} href={`#${cat.replace(/\s+/g, '-').toLowerCase()}`} className="flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-50 hover:text-[#137fec] transition-colors">
                    {cat}
                  </Link>
                ))}
              </nav>
            </div>

            {/* Delivery Methods Legend */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-4">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 px-2">Delivery Methods</h3>
              <div className="space-y-3 px-2">
                <div className="flex items-center gap-3">
                  <div className="h-6 w-6 rounded bg-green-100 text-green-700 flex items-center justify-center">
                    <User className="h-3 w-3" />
                  </div>
                  <span className="text-sm font-medium text-slate-700">In-Person</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="h-6 w-6 rounded bg-blue-100 text-blue-700 flex items-center justify-center">
                    <Laptop className="h-3 w-3" />
                  </div>
                  <span className="text-sm font-medium text-slate-700">Online</span>
                </div>
              </div>
            </div>

            {/* Sidebar CTA */}
            <div className="mt-6 bg-[#137fec] rounded-xl p-6 text-white text-center hidden lg:block">
              <CalendarDays className="h-8 w-8 mx-auto mb-3 text-white/90" />
              <h3 className="text-lg font-bold mb-1">Ready to Book?</h3>
              <p className="text-xs text-blue-100 mb-4">Secure your spot in our upcoming training sessions.</p>
              <Link href="#register">
                <Button className="w-full bg-white text-[#137fec] hover:bg-blue-50 font-bold h-9 text-xs">
                  View Schedule
                </Button>
              </Link>
            </div>

          </div>
        </aside>

        {/* === COURSE GRID === */}
        <div className="flex-1 space-y-12">
          
          {categories.map((category) => {
            // Filter: First by Category, THEN by the Location state
            const categoryTrainings = filteredList.filter(t => t.category === category)
            
            // If no trainings match both category AND location, hide the section
            if (categoryTrainings.length === 0) return null

            return (
              <section key={category} id={category.replace(/\s+/g, '-').toLowerCase()} className="scroll-mt-24 animate-in fade-in duration-500">
                <div className="flex items-center justify-between mb-6 border-b border-slate-200 pb-4">
                  <div>
                    <h2 className="text-2xl font-bold text-[#111418]">{category}</h2>
                    <p className="text-slate-500 text-sm mt-1">Certified modules for professional development.</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {categoryTrainings.map((training) => (
                    <Card key={training.id} className="group border-slate-200 hover:shadow-md transition-all duration-200 hover:border-blue-100 flex flex-col h-full">
                      <CardContent className="p-6 flex flex-col h-full">
                        
                        {/* Card Header (Badges) */}
                        <div className="flex justify-between items-start mb-4">
                          <div className="p-2 bg-blue-50 text-[#137fec] rounded-lg">
                            <CheckCircle2 className="h-5 w-5" />
                          </div>
                          <div className="flex gap-2">
                            {training.format?.map((fmt: string) => (
                              <div key={fmt} className={`h-7 w-7 rounded flex items-center justify-center ${getFormatColor(fmt)}`} title={fmt}>
                                {getFormatIcon(fmt)}
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Card Body */}
                        <h3 className="text-lg font-bold text-[#111418] mb-2 group-hover:text-[#137fec] transition-colors">
                          {training.title}
                        </h3>
                        <p className="text-slate-500 text-sm mb-4 grow leading-relaxed">
                          {training.description}
                        </p>

                        {/* Location Badge */}
                        <div className="flex items-center gap-2 mb-4 text-xs text-slate-500 bg-slate-50 w-fit px-3 py-1.5 rounded-full border border-slate-100">
                          <MapPin className="h-3 w-3 text-[#137fec]" />
                          <span className="font-medium">{training.location || 'Multiple Locations'}</span>
                        </div>

                        {/* Card Footer */}
                        <div className="mt-auto pt-4 border-t border-slate-100 flex items-center justify-between">
                          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                            {training.duration || 'Flexible'}
                          </span>
                          <Link href={`/training/${training.slug}`} className="text-sm font-bold text-[#137fec] flex items-center gap-1 hover:gap-2 transition-all">
                            Details <ArrowRight className="h-4 w-4" />
                          </Link>
                        </div>

                      </CardContent>
                    </Card>
                  ))}
                </div>
              </section>
            )
          })}

          {/* Empty State Message */}
          {filteredList.length === 0 && (
             <div className="text-center py-20 bg-white rounded-xl border border-dashed border-slate-200">
                <p className="text-slate-500">No trainings found for this location.</p>
                <Button variant="link" onClick={() => setSelectedLocation('All')} className="text-[#137fec]">Clear Filters</Button>
             </div>
          )}

        </div>
      </div>
    </div>
  )
}