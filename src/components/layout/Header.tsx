'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { createClient } from '@/utils/supabase/client'
import { Button } from '@/components/ui/button'
import { 
  Menu, X, ChevronDown, BookOpen, GraduationCap, 
  Phone, User, HeartPulse, Sparkles
} from 'lucide-react'
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

export default function Header() {
  const supabase = createClient()
  const pathname = usePathname()
  
  const [isScrolled, setIsScrolled] = useState(false)
  const [isMobileOpen, setIsMobileOpen] = useState(false)
  
  const [menuItems, setMenuItems] = useState<any[]>([])
  const [smartCategories, setSmartCategories] = useState<any[]>([])
  const [smartPages, setSmartPages] = useState<any[]>([])

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    const initData = async () => {
      const { data: menus } = await supabase.from('site_menus').select('*').eq('is_active', true).order('sort_order')
      if (menus) setMenuItems(menus)

      const { data: cats } = await supabase.from('activity_categories').select('name, id').limit(5)
      if (cats) setSmartCategories(cats)

      const { data: pgs } = await supabase.from('pages').select('title, slug').eq('is_published', true).limit(5)
      if (pgs) setSmartPages(pgs)
    }
    initData()
  }, [])

  return (
    <>
      <header 
        className={`sticky top-0 z-50 transition-all duration-500 border-b ${
            isScrolled 
              ? 'bg-white/80 backdrop-blur-md shadow-sm border-slate-200 py-3' 
              : 'bg-white border-slate-100 py-4 shadow-sm' 
          }`}
      >
        <div className="container mx-auto px-4 flex items-center justify-between">
          
          {/* LOGO */}
          <Link href="/" className="flex items-center gap-2 group">
            <div className="h-10 w-10 rounded-xl flex items-center justify-center transition-colors bg-[#137fec] text-white">
               <HeartPulse className="h-6 w-6" />
            </div>
            <span className="text-xl font-black tracking-tight text-slate-900">
              BoldHeart<span className="text-[#137fec]">.</span>
            </span>
          </Link>

          {/* DESKTOP NAV */}
          <nav className="hidden lg:flex items-center gap-6">
            {menuItems.map((item) => {
                if (item.type === 'training_smart') {
                    return (
                        <DropdownMenu key={item.id}>
                            <DropdownMenuTrigger className="flex items-center gap-1 text-sm font-bold transition-colors outline-none text-slate-600 hover:text-[#137fec]">
                                {item.label} <ChevronDown className="h-3 w-3" />
                            </DropdownMenuTrigger>
                            <DropdownMenuContent className="w-56 p-2 rounded-xl border-slate-100 shadow-xl bg-white/95 backdrop-blur-sm">
                                <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-2 py-1.5 mb-1">Categories</div>
                                {smartCategories.map((cat) => (
                                    <DropdownMenuItem key={cat.id} asChild>
                                        <Link href={`/training?category=${cat.name}`} className="cursor-pointer font-bold text-slate-600 focus:text-[#137fec] focus:bg-blue-50 rounded-lg">
                                            {cat.name}
                                        </Link>
                                    </DropdownMenuItem>
                                ))}
                                <div className="h-px bg-slate-100 my-2"></div>
                                <DropdownMenuItem asChild>
                                    <Link href={item.path} className="cursor-pointer font-bold text-[#137fec] flex items-center justify-between">
                                        View All <GraduationCap className="h-4 w-4" />
                                    </Link>
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    )
                }

                if (item.type === 'pages_smart') {
                    return (
                        <DropdownMenu key={item.id}>
                            <DropdownMenuTrigger className="flex items-center gap-1 text-sm font-bold transition-colors outline-none text-slate-600 hover:text-[#137fec]">
                                {item.label} <ChevronDown className="h-3 w-3" />
                            </DropdownMenuTrigger>
                            <DropdownMenuContent className="w-56 p-2 rounded-xl border-slate-100 shadow-xl bg-white/95 backdrop-blur-sm">
                                {smartPages.map((page) => (
                                    <DropdownMenuItem key={page.slug} asChild>
                                        <Link href={`/${page.slug}`} className="cursor-pointer font-bold text-slate-600 focus:text-[#137fec] focus:bg-blue-50 rounded-lg">
                                            {page.title}
                                        </Link>
                                    </DropdownMenuItem>
                                ))}
                                <DropdownMenuItem asChild>
                                    <Link href="/contact" className="cursor-pointer font-bold text-slate-600 focus:text-[#137fec] focus:bg-blue-50 rounded-lg">
                                        Contact Us
                                    </Link>
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    )
                }

                return (
                    <Link 
                        key={item.id} 
                        href={item.path}
                        className="text-sm font-bold transition-colors text-slate-600 hover:text-[#137fec]"
                    >
                        {item.label}
                    </Link>
                )
            })}
          </nav>

          {/* ACTION BUTTONS */}
          <div className="hidden lg:flex items-center gap-4">
             <Link href="/training">
                <Button variant="ghost" size="sm" className="font-bold hover:bg-slate-100 text-slate-600 hover:text-[#137fec]">
                    <User className="h-4 w-4 mr-2" /> Portal
                </Button>
             </Link>
             <Link href="/contact">
                <Button className="bg-[#111418] text-white hover:bg-[#137fec] font-bold rounded-full px-6 transition-all shadow-lg">
                    Get Care
                </Button>
             </Link>
          </div>

          {/* MOBILE TOGGLE */}
          <button 
            onClick={() => setIsMobileOpen(true)}
            className="lg:hidden p-2 rounded-lg transition-colors text-slate-900 hover:bg-slate-100"
          >
            <Menu className="h-7 w-7" />
          </button>
        </div>
      </header>

      {/* --- MOBILE MENU --- */}
      <div className={`fixed inset-0 z-60 bg-slate-900/50 backdrop-blur-sm transition-opacity duration-300 lg:hidden ${isMobileOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`} onClick={() => setIsMobileOpen(false)} />
      
      <div className={`fixed top-0 right-0 z-70 h-full w-80 bg-white shadow-2xl transform transition-transform duration-300 ease-out lg:hidden ${isMobileOpen ? 'translate-x-0' : 'translate-x-full'}`}>
         <div className="p-6 h-full flex flex-col">
            <div className="flex justify-between items-center mb-8">
               <span className="text-xl font-black text-slate-900">Menu</span>
               <button onClick={() => setIsMobileOpen(false)} className="p-2 bg-slate-50 text-slate-400 hover:text-red-500 rounded-full transition-colors">
                  <X className="h-5 w-5" />
               </button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-6">
               <div className="space-y-4">
                  {menuItems.map((item) => (
                      <Link 
                        key={item.id} 
                        href={item.path} 
                        onClick={() => setIsMobileOpen(false)} 
                        className="block text-lg font-bold text-slate-600 hover:text-[#137fec]"
                      >
                        {item.label}
                      </Link>
                  ))}
               </div>
            </div>

            <div className="pt-6 border-t border-slate-100 space-y-3">
               <Link href="/login" onClick={() => setIsMobileOpen(false)}>
                  <Button variant="outline" className="w-full justify-start h-12 font-bold text-slate-600 border-slate-200">
                     <User className="mr-3 h-4 w-4" /> Staff Portal
                  </Button>
               </Link>
               <Link href="/contact" onClick={() => setIsMobileOpen(false)}>
                  <Button className="w-full justify-start h-12 font-bold bg-[#137fec] text-white">
                     <Phone className="mr-3 h-4 w-4" /> Contact Support
                  </Button>
               </Link>
            </div>
         </div>
      </div>
    </>
  )
}