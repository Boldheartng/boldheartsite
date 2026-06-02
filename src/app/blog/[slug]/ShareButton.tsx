'use client'

import { Button } from '@/components/ui/button'
import { Share2, Check, Copy } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'

export default function ShareButton({ title }: { title: string }) {
  const [copied, setCopied] = useState(false)

  const handleShare = async () => {
    const url = window.location.href

    // 1. Try Native Share (Mobile)
    if (navigator.share) {
      try {
        await navigator.share({
          title: title,
          text: `Check out this article on BoldHeart: ${title}`,
          url: url,
        })
        return
      } catch (err) {
        console.log('Error sharing:', err)
      }
    }

    // 2. Fallback: Copy to Clipboard (Desktop)
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      toast.success('Link copied to clipboard!')
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      toast.error('Failed to copy link')
    }
  }

  return (
    <Button 
      variant="outline" 
      size="sm" 
      onClick={handleShare}
      className="gap-2 bg-white/10 text-white border-white/20 hover:bg-white/20 hover:text-white transition-all backdrop-blur-sm"
    >
      {copied ? <Check className="h-4 w-4" /> : <Share2 className="h-4 w-4" />}
      {copied ? 'Copied' : 'Share'}
    </Button>
  )
}