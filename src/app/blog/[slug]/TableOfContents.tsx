'use client'

import { useEffect, useState } from 'react'

export default function TableOfContents() {
  const [headings, setHeadings] = useState<{ id: string; text: string; level: number }[]>([])
  const [activeId, setActiveId] = useState('')

  useEffect(() => {
    // Finds all h2 and h3 elements inside the article
    const elements = Array.from(document.querySelectorAll('#blog-content h2, #blog-content h3'))
    
    const data = elements.map((elem, index) => {
      // Add ID if missing so we can link to it
      if (!elem.id) elem.id = `section-${index}`
      return {
        id: elem.id,
        text: elem.textContent || '',
        level: Number(elem.tagName.substring(1))
      }
    })
    setHeadings(data)

    // Scroll Spy Logic
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id)
          }
        })
      },
      { rootMargin: '-100px 0px -66%' }
    )

    elements.forEach((elem) => observer.observe(elem))
    return () => observer.disconnect()
  }, [])

  if (headings.length === 0) return null

  return (
    <nav className="space-y-1 border-l-2 border-slate-100">
      {headings.map((heading) => (
        <a
          key={heading.id}
          href={`#${heading.id}`}
          onClick={(e) => {
            e.preventDefault()
            document.getElementById(heading.id)?.scrollIntoView({ behavior: 'smooth' })
          }}
          className={`
            block py-2 pr-4 text-sm transition-colors border-l-2 -ml-0.5 pl-4
            ${heading.level === 3 ? 'pl-8' : ''}
            ${activeId === heading.id 
              ? 'border-[#137fec] text-[#137fec] font-bold' 
              : 'border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-300'}
          `}
        >
          {heading.text}
        </a>
      ))}
    </nav>
  )
}