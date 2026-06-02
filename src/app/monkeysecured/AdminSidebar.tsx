'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { createClient } from '@/utils/supabase/client'
import { 
  LayoutDashboard, 
  Users, 
  GraduationCap, 
  CalendarDays, 
  Settings, 
  LogOut, 
  Heart,
  FileText
} from 'lucide-react'

export function AdminSidebar() {
  const pathname = usePathname()
  const router = useRouter()
  const supabase = createClient()

  // Handle Logout
  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/login')
    router.refresh()
  }

  // Define Menu Items
  const menuItems = [
    { 
      name: 'Dashboard', 
      href: '/admin', 
      icon: <LayoutDashboard className="h-5 w-5" /> 
    },
    { 
      name: 'Registrations', 
      href: '/admin/registrations', 
      icon: <Users className="h-5 w-5" /> 
    },
    { 
      name: 'Trainings', 
      href: '/admin/trainings', 
      icon: <GraduationCap className="h-5 w-5" /> 
    },
    { 
      name: 'Events', 
      href: '/admin/events', 
      icon: <CalendarDays className="h-5 w-5" /> 
    },
    {
      name: 'Site Content',
      href: '/admin/content', // We can build this later for Home/About editing
      icon: <FileText className="h-5 w-5" />
    }
  ]

  return (
    <aside className="w-64 bg-[#111418] text-slate-300 flex flex-col h-screen fixed left-0 top-0 border-r border-slate-800 z-50">
      
      {/* 1. BRAND LOGO */}
      <div className="h-16 flex items-center gap-3 px-6 border-b border-slate-800">
        <div className="h-8 w-8 bg-[#137fec] rounded-lg flex items-center justify-center text-white">
          <Heart className="h-5 w-5 fill-current" />
        </div>
        <span className="font-bold text-white tracking-tight">BoldHeart Admin</span>
      </div>

      {/* 2. NAVIGATION LINKS */}
      <nav className="flex-1 py-6 px-3 space-y-1 overflow-y-auto">
        <p className="px-3 text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
          Management
        </p>
        
        {menuItems.map((item) => {
          const isActive = pathname === item.href
          
          return (
            <Link 
              key={item.href} 
              href={item.href}
              className={`
                flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 group
                ${isActive 
                  ? 'bg-[#137fec] text-white shadow-md shadow-blue-900/20' 
                  : 'hover:bg-white/5 hover:text-white'
                }
              `}
            >
              <span className={`${isActive ? 'text-white' : 'text-slate-400 group-hover:text-white'}`}>
                {item.icon}
              </span>
              <span className="font-medium text-sm">{item.name}</span>
            </Link>
          )
        })}

        {/* Separator for Settings/System */}
        <div className="pt-6 mt-6 border-t border-slate-800">
          <p className="px-3 text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
            System
          </p>
          <Link 
            href="/admin/settings"
            className={`
              flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 group
              ${pathname === '/admin/settings' 
                ? 'bg-[#137fec] text-white' 
                : 'hover:bg-white/5 hover:text-white'
              }
            `}
          >
            <Settings className="h-5 w-5 text-slate-400 group-hover:text-white" />
            <span className="font-medium text-sm">Settings</span>
          </Link>
        </div>
      </nav>

      {/* 3. USER / LOGOUT */}
      <div className="p-4 border-t border-slate-800 bg-[#0d0f12]">
        <div className="flex items-center gap-3 mb-4 px-2">
          <div className="h-8 w-8 rounded-full bg-slate-700 flex items-center justify-center text-xs font-bold text-white">
            AD
          </div>
          <div className="flex-1 overflow-hidden">
            <p className="text-sm font-medium text-white truncate">Administrator</p>
            <p className="text-xs text-slate-500 truncate">admin@boldheart.com</p>
          </div>
        </div>
        
        <button 
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 bg-slate-800 hover:bg-red-900/30 hover:text-red-400 text-slate-300 py-2 rounded-lg text-sm font-medium transition-colors"
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </button>
      </div>

    </aside>
  )
}