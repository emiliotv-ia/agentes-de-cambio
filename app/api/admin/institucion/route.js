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
    const body = await request.json()
    const { nombre, slug, descripcion, direccion, localidad, latitud, longitud,
      telefono, email, whatsapp, instagram, historia, responsables, dirigido_a,
      anio_fundacion, estado_verificacion, acepta_retiro } = body

    const { data, error } = await supabase
      .from('instituciones')
      .insert([{
        nombre, slug, descripcion, direccion, localidad,
        latitud: latitud || null, longitud: longitud || null,
        telefono: telefono || null, email: email || null,
        whatsapp: whatsapp || null, instagram: instagram || null,
        historia: historia || null, responsables: responsables || null,
        dirigido_a: dirigido_a || null,
        anio_fundacion: anio_fundacion || null,
        estado_verificacion: estado_verificacion || 'verificada',
        acepta_retiro: acepta_retiro || false,
        promedio: 0, total_resenas: 0
      }])
      .select()

    if (error) return Response.json({ error: error.message }, { status: 400 })
    return Response.json({ success: true, institucion: data?.[0] }, { status: 201 })
  } catch (err) {
    return Response.json({ error: err.message }, { status: 500 })
  }
}

export async function DELETE(request) {
  if (noAutorizado(request)) return NO_AUTORIZADO()
  try {
    const { id } = await request.json()
    const { error } = await supabase.from('instituciones').delete().eq('id', id)
    if (error) return Response.json({ error: error.message }, { status: 400 })
    return Response.json({ success: true })
  } catch (err) {
    return Response.json({ error: err.message }, { status: 500 })
  }
}

export async function PUT(request) {
  if (noAutorizado(request)) return NO_AUTORIZADO()
  try {
    const body = await request.json()
    const { id, descripcion, historia, responsables, dirigido_a, whatsapp, instagram, anio_fundacion, estado_verificacion, latitud, longitud } = body

    const { error } = await supabase
      .from('instituciones')
      .update({
        descripcion, historia, responsables, dirigido_a,
        whatsapp, instagram,
        latitud: latitud ? parseFloat(latitud) : null,
        longitud: longitud ? parseFloat(longitud) : null,
        anio_fundacion: anio_fundacion ? parseInt(anio_fundacion) : null,
        estado_verificacion: estado_verificacion || 'en_proceso',
        updated_at: new Date().toISOString()
      })
      .eq('id', id)

    if (error) return Response.json({ error: error.message }, { status: 400 })
    return Response.json({ success: true })
  } catch (err) {
    return Response.json({ error: err.message }, { status: 500 })
  }
  }
