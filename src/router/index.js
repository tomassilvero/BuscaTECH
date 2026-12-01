
import { createRouter, createWebHistory } from 'vue-router'
import { supabase } from '../services/supabase'
import { obtenerPerfilActual } from '../services/permisos'

const routes = [
  { path: '/', name: 'inicio', component: () => import('../views/InicioView.vue') },
  { path: '/catalogo', name: 'catalogo', component: () => import('../views/CatalogoView.vue') },
  { path: '/objetos/nuevo', name: 'nuevo-objeto', component: () => import('../views/ObjetoFormView.vue'), meta: { requiresRole: ['administrador', 'panolero'] } },
  { path: '/objetos/:id', name: 'detalle-objeto', component: () => import('../views/ObjetoDetalleView.vue') },
  { path: '/objetos/:id/editar', name: 'editar-objeto', component: () => import('../views/ObjetoFormView.vue'), meta: { requiresRole: ['administrador', 'panolero'] } },
  { path: '/guia', name: 'guia', component: () => import('../views/GuiaView.vue') },
  { path: '/ubicaciones', name: 'ubicaciones', component: () => import('../views/UbicacionesView.vue') },
  { path: '/seguridad', name: 'seguridad', component: () => import('../views/SeguridadView.vue') },
  { path: '/administracion', name: 'administracion', component: () => import('../views/AdministracionView.vue'), meta: { requiresRole: ['administrador'] } },
  { path: '/login', name: 'login', component: () => import('../views/LoginView.vue') },
  { path: '/registro', name: 'registro', component: () => import('../views/RegistroView.vue') },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior: () => ({ top: 0 }),
})

router.beforeEach(async (to) => {
  const rutasPublicas = ['login', 'registro']
  const esPublica = rutasPublicas.includes(to.name)

  const {
    data: { session },
  } = await supabase.auth.getSession()

  // Si no inició sesión, solamente puede acceder al login y registro
  if (!session) {
    if (esPublica) return true

    return {
      name: 'login',
      query: { redirect: to.fullPath },
    }
  }

  // Si ya inició sesión, no necesita volver al login o registro
  if (esPublica) {
    return { name: 'catalogo' }
  }

  // Comprobar permisos de roles cuando la ruta los requiere
  if (to.meta.requiresRole) {
    try {
      const perfil = await obtenerPerfilActual()

      if (!perfil || !to.meta.requiresRole.includes(perfil.rol)) {
        return {
          name: 'catalogo',
          query: { acceso: 'denegado' },
        }
      }
    } catch (error) {
      console.error('Error al verificar permisos:', error)

      return {
        name: 'catalogo',
        query: { acceso: 'denegado' },
      }
    }
  }

  return true
})

export default router
