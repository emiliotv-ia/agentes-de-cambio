import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
)

// Solo admin: la contraseña vive en la variable de entorno ADMIN_PASSWORD (Vercel), nunca en el código.
function noAutorizado(request) {
  const pass = process.env.ADMIN_PASSWORD
  return !pass || request.headers.get('x-admin-password') !== pass
}
const NO_AUTORIZADO = () => Response.json({ error: 'No autorizado' }, { status: 401 })

export async function POST(request) {
  if (noAutorizado(request)) return NO_AUTORIZADO()
  try {
    const { id } = await request.json()
    const { error } = await supabase
      .from('solicitudes_instituciones')
      .update({ estado: 'rechazada' })
      .eq('id', id)

    if (error) return Response.json({ error: error.message }, { status: 400 })
    return Response.json({ success: true })
  } catch (err) {
    return Response.json({ error: err.message }, { status: 500 })
  }
}
