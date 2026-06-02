'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Search, SlidersHorizontal, Clock, ArrowRight, BookOpen, Award, CheckCircle2 } from 'lucide-react'
import Link from 'next/link'

export default function TrainingInteractiveGrid({ initialTrainings, categories }: { initialTrainings: any[], categories: any[] }) {
  // Filter States
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All')
  
  // Pagination State
  const [visibleCount, setVisibleCount] = useState(6)

  // 1. Filter Logic
  const filteredTrainings = initialTrainings.filter(item => {
    const categoryName = item.activity_categories?.name || 'Uncategorized'
    const matchesCategory = selectedCategory === 'All' || categoryName === selectedCategory
    
    const searchLower = searchQuery.toLowerCase()
    const matchesSearch = item.title.toLowerCase().includes(searchLower) || 
                          (item.summary && item.summary.toLowerCase().includes(searchLower))
    
    return matchesCategory && matchesSearch
  })

  // 2. Pagination Logic
  const visibleTrainings = filteredTrainings.slice(0, visibleCount)
  const hasMore = visibleCount < filteredTrainings.length

  const handleLoadMore = () => setVisibleCount(prev => prev + 6)

  // Reset pagination when filters change
  useEffect(() => {
    setVisibleCount(6)
  }, [searchQuery, selectedCategory])

  return (
    <div className="w-full relative z-20 -mt-10 md:-mt-16">
      {/* SEARCH & FILTER BAR */}
      <div className="bg-white p-4 md:p-6 shadow-xl border border-slate-100 rounded-3xl mx-auto max-w-5xl mb-16">
        <div className="flex flex-col md:flex-row gap-4">
          {/* Search Input */}
          <div className="flex-[2] relative border-b md:border-b-0 md:border-r border-slate-100 pr-4">
            <Search className="absolute left-3 top-3.5 h-5 w-5 text-slate-400" />
            <input 
              className="w-full pl-10 h-12 border-none focus:outline-none text-slate-900 font-medium placeholder:text-slate-400 bg-transparent" 
              placeholder="Search certifications or keywords..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {/* Category Dropdown */}
          <div className="flex-1 border-b md:border-b-0 md:border-r border-slate-100 px-2 flex items-center">
             <SlidersHorizontal className="h-4 w-4 text-slate-400 mr-2 shrink-0" />
             <select 
               className="w-full h-12 bg-transparent text-slate-600 font-bold focus:outline-none appearance-none cursor-pointer text-sm"
               value={selectedCategory}
               onChange={(e) => setSelectedCategory(e.target.value)}
             >
               <option value="All">All Categories</option>
               {categories.map((cat) => (
                 <option key={cat.id} value={cat.name}>{cat.name}</option>
               ))}
             </select>
          </div>

          <Button className="bg-[#137fec] h-12 px-8 rounded-2xl font-bold shadow-md shadow-blue-200 hover:bg-blue-600 transition-all shrink-0">
             Find Courses
          </Button>
        </div>
      </div>

      {/* DIRECTORY GRID */}
      <div className="mb-10 flex justify-between items-end">
        <h2 className="text-xl font-black text-[#111418]">
            Showing {filteredTrainings.length} {filteredTrainings.length === 1 ? 'Program' : 'Programs'}
        </h2>
      </div>

      {filteredTrainings.length > 0 ? (
        <>
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {visibleTrainings.map((course) => (
              <Card key={course.id} className="group flex flex-col h-full bg-white border border-slate-100 shadow-sm hover:shadow-2xl hover:border-blue-100 transition-all duration-300 overflow-hidden rounded-[2rem]">
                
                {/* Image Banner */}
                <div className="h-52 w-full bg-slate-100 relative overflow-hidden">
                  {course.image_url ? (
                    <img 
                      src={course.image_url} 
                      alt={course.title} 
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-300 bg-slate-50">
                      <BookOpen className="h-12 w-12 opacity-20" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                  
                  {/* Category Badge */}
                  <div className="absolute top-4 left-4 bg-white/95 backdrop-blur text-[#137fec] text-[10px] font-black uppercase tracking-widest px-3 py-1.5 rounded-full shadow-sm">
                    {course.activity_categories?.name || 'General'}
                  </div>
                </div>

                <CardHeader className="pt-6 pb-2 px-6">
                  {course.is_featured && (
                    <div className="flex items-center gap-1.5 mb-3">
                        <div className="h-1.5 w-1.5 rounded-full bg-green-500 animate-pulse"></div>
                        <span className="text-[10px] font-bold text-green-700 uppercase tracking-wider">Featured Program</span>
                    </div>
                  )}
                  <CardTitle className="text-xl font-black text-[#111418] leading-tight group-hover:text-[#137fec] transition-colors line-clamp-2">
                    {course.title}
                  </CardTitle>
                </CardHeader>
                
                <CardContent className="flex-1 px-6 pb-6 space-y-4">
                  <p className="text-sm text-slate-500 leading-relaxed line-clamp-3">
                    {course.summary}
                  </p>
                  
                  {/* Schema Data Mapping */}
                  <div className="flex flex-wrap gap-2 pt-2">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700 bg-slate-50 px-3 py-2 rounded-lg border border-slate-100">
                      <Clock className="h-3.5 w-3.5 text-[#137fec]" /> 
                      {course.duration || 'TBA'}
                    </div>
                    {course.ceu_text && (
                      <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700 bg-slate-50 px-3 py-2 rounded-lg border border-slate-100">
                        <Award className="h-3.5 w-3.5 text-amber-500" /> 
                        {course.ceu_text}
                      </div>
                    )}
                  </div>
                </CardContent>
                
                <CardFooter className="p-6 pt-0 border-t border-slate-50 mt-auto">
                  <Link href={`/training/${course.slug}`} className="w-full mt-4">
                    <Button variant="outline" className="w-full h-12 rounded-xl border-slate-200 text-[#137fec] hover:bg-[#137fec] hover:text-white hover:border-transparent font-bold transition-all group/btn">
                      View Curriculum 
                      <ArrowRight className="h-4 w-4 ml-2 transition-transform group-hover/btn:translate-x-1" />
                    </Button>
                  </Link>
                </CardFooter>
              </Card>
            ))}
          </div>

          {/* Load More Pagination */}
          {hasMore && (
            <div className="mt-16 text-center">
              <Button 
                onClick={handleLoadMore}
                variant="outline" 
                className="px-12 h-14 rounded-2xl font-bold border-slate-200 text-slate-600 hover:bg-slate-50 shadow-sm"
              >
                Load More Programs ({filteredTrainings.length - visibleCount} remaining)
              </Button>
            </div>
          )}
        </>
      ) : (
        <div className="text-center py-24 bg-white rounded-3xl border border-dashed border-slate-300 shadow-sm">
          <div className="h-20 w-20 bg-slate-50 text-slate-300 rounded-full flex items-center justify-center mx-auto mb-6">
            <Search className="h-8 w-8" />
          </div>
          <h3 className="text-2xl font-black text-[#111418] mb-2">No Programs Found</h3>
          <p className="text-slate-500 max-w-md mx-auto mb-6">We couldn't find any courses matching your current search or category filters.</p>
          <Button 
            onClick={() => { setSearchQuery(''); setSelectedCategory('All'); }}
            className="bg-[#137fec] text-white font-bold rounded-xl h-12 px-8"
          >
            Clear All Filters
          </Button>
        </div>
      )}
    </div>
  )
}