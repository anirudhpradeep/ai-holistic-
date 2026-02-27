import { createServerClient } from '@/lib/supabase/server'
import { USER_ID } from '@/lib/constants'

export async function GET() {
  const supabase = createServerClient()
  const { data, error } = await supabase
    .from('skill_data')
    .select('*')
    .eq('user_id', USER_ID)
    .single()

  if (error || !data) {
    return Response.json(null)
  }

  return Response.json(data)
}
