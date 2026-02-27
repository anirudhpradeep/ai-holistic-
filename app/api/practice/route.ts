import { createServerClient } from '@/lib/supabase/server'
import { USER_ID } from '@/lib/constants'

export async function POST(req: Request) {
  const { content, url } = await req.json()

  const supabase = createServerClient()
  const { error } = await supabase
    .from('skill_data')
    .update({
      practice_content: content,
      practice_url: url,
      updated_at: new Date().toISOString(),
    })
    .eq('user_id', USER_ID)

  if (error) {
    return Response.json({ success: false, error: error.message }, { status: 500 })
  }

  return Response.json({ success: true })
}

export async function GET() {
  const supabase = createServerClient()
  const { data } = await supabase
    .from('skill_data')
    .select('practice_content, practice_url')
    .eq('user_id', USER_ID)
    .single()

  return Response.json({
    content: data?.practice_content || '',
    url: data?.practice_url || '',
  })
}
