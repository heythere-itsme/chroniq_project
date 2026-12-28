import { createBrowserClient } from '@supabase/ssr'
import { isLocalDevMode } from './config'
import { createLocalDevClient } from './localDevClient'

export function createClient() {
  if (isLocalDevMode()) {
    return createLocalDevClient()
  }

  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
}