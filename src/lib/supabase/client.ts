import { createBrowserClient } from '@supabase/ssr'
import { getSupabaseKey, getSupabaseUrl, isLocalDevMode } from './config'
import { createLocalDevClient } from './localDevClient'

export function createClient() {
  if (isLocalDevMode()) {
    return createLocalDevClient()
  }

  return createBrowserClient(
    getSupabaseUrl()!,
    getSupabaseKey()!
  )
}