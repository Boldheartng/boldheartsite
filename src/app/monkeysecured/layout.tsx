'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { createClient } from '@/utils/supabase/client'
import { 
  LayoutDashboard, 
  MessageSquare, 
  FileText, 
  Briefcase, 
  Calendar, 
  Users, 
  Settings, 
  LogOut,
  ChevronDown,
  ChevronRight,
  Home,
  Info,
  Phone,
  GraduationCap,
  PenTool, 
  Mail
} from 'lucide-react'
import { toast } from 'sonner'

type MenuItem = {
  name: string
  path?: string
  icon: any
  subItems?: { name: string; path: string; icon: any }[]
}

const MENU: MenuItem[] = [
  { name: 'Dashboard', path: '/monkeysecured', icon: LayoutDashboard },
  { name: 'Inbox', path: '/monkeysecured/bookings', icon: MessageSquare },
  { name: 'Registrations', path: '/monkeysecured/registrations', icon: Users },
  { name: 'Pages', path: '/monkeysecured/pages', icon: Users },
  
  { 
    name: 'Site Content', 
    icon: FileText,
    subItems: [
      { name: 'Home Page', path: '/monkeysecured/home', icon: Home },
      { name: 'About Page', path: '/monkeysecured/about', icon: Info },
      { name: 'Blog', path: '/monkeysecured/blog', icon: PenTool },
      { name: 'Services Intro', path: '/monkeysecured/services-content', icon: Briefcase },
      { name: 'Navigation', path: '/monkeysecured/navigation', icon: Briefcase },
      { name: 'Footer', path: '/monkeysecured/footer', icon: Briefcase },
      { name: 'Contact Page', path: '/monkeysecured/contact', icon: Phone },
    ]
  },

  { name: 'Services List', path: '/monkeysecured/services', icon: Briefcase },
  { name: 'Events', path: '/monkeysecured/events', icon: Calendar },
  { name: 'Trainings', path: '/monkeysecured/trainings', icon: GraduationCap },
  { name: 'Subscriptions', path: '/monkeysecured/subscriptions', icon: Mail },
  
  { name: 'Settings', path: '/monkeysecured/settings', icon: Settings },
]

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const supabase = createClient()
  
  const [openMenus, setOpenMenus] = useState<string[]>(() => {
    if (pathname.includes('/monkeysecured/home') || pathname.includes('/monkeysecured/about') || pathname.includes('/monkeysecured/contact') || pathname.includes('/monkeysecured/services-content')) {
      return ['Site Content']
    }
    return []
  })

  const toggleMenu = (name: string) => {
    setOpenMenus(prev => 
      prev.includes(name) ? prev.filter(item => item !== name) : [...prev, name]
    )
  }

  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut()
    if (error) {
      toast.error('Logout failed')
    } else {
      toast.success('Signed out successfully')
      router.push('/login') 
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 flex font-sans text-sm">
      
      {/* SIDEBAR */}
      <aside className="w-64 bg-[#111418] text-white hidden md:flex flex-col fixed h-full z-50 border-r border-slate-800 shadow-xl">
        
        {/* Header */}
        <div className="h-16 flex items-center px-6 border-b border-slate-800 shrink-0 bg-[#111418]">
          <div className="h-7 w-7 bg-[#137fec] rounded-lg flex items-center justify-center font-bold text-xs mr-3 text-white shadow-lg shadow-blue-900/50">B</div>
          <span className="font-bold tracking-tight text-base text-white">AdminPanel</span>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto overflow-x-hidden custom-scrollbar">
          <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-3 px-2 mt-2 opacity-60">Main Menu</div>
          
          {MENU.map((item) => {
            const Icon = item.icon
            const isParentActive = item.path === pathname || item.subItems?.some(sub => sub.path === pathname)
            const isOpen = openMenus.includes(item.name)

            return (
              <div key={item.name}>
                {item.subItems ? (
                  <button 
                    onClick={() => toggleMenu(item.name)}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg transition-all duration-200 group ${
                      isParentActive ? 'text-white bg-slate-800/50' : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Icon className={`h-4 w-4 ${isParentActive ? 'text-[#137fec]' : 'text-slate-500 group-hover:text-white'}`} />
                      <span className="font-medium text-sm">{item.name}</span>
                    </div>
                    {isOpen ? <ChevronDown className="h-3 w-3 opacity-40"/> : <ChevronRight className="h-3 w-3 opacity-40"/>}
                  </button>
                ) : (
                  <Link href={item.path!}>
                    <div className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 group ${
                      pathname === item.path 
                        ? 'bg-[#137fec] text-white font-semibold shadow-lg shadow-blue-900/20' 
                        : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                    }`}>
                      <Icon className={`h-4 w-4 ${pathname === item.path ? 'text-white' : 'text-slate-500 group-hover:text-white'}`} />
                      <span className="text-sm">{item.name}</span>
                    </div>
                  </Link>
                )}

                {item.subItems && isOpen && (
                  <div className="mt-1 ml-4 pl-3 border-l border-slate-700 space-y-1">
                    {item.subItems.map((sub) => {
                      const SubIcon = sub.icon
                      const isSubActive = pathname === sub.path
                      return (
                        <Link key={sub.path} href={sub.path}>
                          <div className={`flex items-center gap-2 px-3 py-2 rounded-md text-xs transition-colors ${
                            isSubActive ? 'text-white bg-slate-800 font-medium' : 'text-slate-500 hover:text-white hover:bg-slate-800/50'
                          }`}>
                            <SubIcon className="h-3 w-3" />
                            {sub.name}
                          </div>
                        </Link>
                      )
                    })}
                  </div>
                )}
              </div>
            )
          })}

          {/* LOGOUT BUTTON - NOW DIRECTLY UNDER SETTINGS */}
          <div className="pt-4 mt-2 border-t border-slate-800">
             <button 
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 group text-red-400 hover:bg-red-900/20 hover:text-red-300"
              >
                <LogOut className="h-4 w-4" />
                <span className="text-sm font-medium">Sign Out</span>
              </button>
          </div>

        </nav>

      </aside>

      {/* MAIN CONTENT AREA */}
      <main className="flex-1 md:ml-64 p-6 md:p-10 transition-all bg-slate-50 min-h-screen">
        <div className="max-w-7xl mx-auto">
          {children}
        </div>
      </main>

    </div>
  )
}