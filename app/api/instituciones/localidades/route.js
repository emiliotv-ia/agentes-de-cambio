import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

const supabase = createClient(supabaseUrl, supabaseAnonKey)

export async function GET(request) {
  try {
    const { data, error } = await supabase
      .from('instituciones')
      .select('localidad', { count: 'exact' })
      .neq('localidad', null)

    if (error) {
      return Response.json({ error: error.message }, { status: 400 })
    }

    // Obtener localidades únicas y ordenadas
    const localidades = [...new Set(data?.map(i => i.localidad) || [])]
      .filter(Boolean)
      .sort()

    return Response.json({
      success: true,
      count: localidades.length,
      localidades
    })
  } catch (err) {
    return Response.json({ error: err.message }, { status: 500 })
  }
}
