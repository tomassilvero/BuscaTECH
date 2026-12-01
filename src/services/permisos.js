import { supabase } from './supabase'

export async function obtenerPerfilActual() {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null
  const { data, error } = await supabase
    .from('perfiles')
    .select('id,nombre,apellido,tipo_integrante,rol')
    .eq('id', user.id)
    .maybeSingle()
  if (error) throw error
  return data
}

export function puedeGestionarObjetos(rol) {
  return ['administrador', 'panolero'].includes(rol)
}

export function esAdministrador(rol) {
  return rol === 'administrador'
}
