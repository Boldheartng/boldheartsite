// src/app/api/keep-alive/route.ts
import { NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'

// FORCE REFRESH: Ensures the ping actually hits the database and doesn't just read cache
export const revalidate = 0; 

export async function GET() {
  const supabase = await createClient()

  // We ask Supabase for just ONE id from your services table. 
  // This is a microscopic query, but it counts as "activity".
  const { data, error } = await supabase
    .from('services')
    .select('id')
    .limit(1)

  if (error) {
    console.error("Keep-Alive Ping Failed:", error)
    return NextResponse.json({ status: 'Failed', error: error.message }, { status: 500 })
  }

  return NextResponse.json({ status: 'Success', message: 'Database is awake!' })
}