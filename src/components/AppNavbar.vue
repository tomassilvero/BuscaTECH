<script setup>
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { supabase } from '../services/supabase'

const route = useRoute()
const esVistaAutenticacion = computed(() =>
  ['/login', '/registro'].includes(route.path),
)

const menuOpen = ref(false)
const usuario = ref(null)
const perfil = ref(null)
const cargandoPerfil = ref(false)

let suscripcionAuth = null
let solicitudPerfil = 0

const nombreUsuario = computed(() => {
  const nombreCompleto = [perfil.value?.nombre, perfil.value?.apellido]
    .filter(Boolean)
    .join(' ')
    .trim()

  return nombreCompleto || 'Sesión iniciada'
})

function closeMenu() {
  menuOpen.value = false
}

async function cargarPerfil(usuarioId) {
  if (!usuarioId) {
    perfil.value = null
    return
  }

  const solicitudActual = ++solicitudPerfil
  cargandoPerfil.value = true

  try {
    const { data, error } = await supabase
      .from('perfiles')
      .select('nombre, apellido, tipo_integrante, rol')
      .eq('id', usuarioId)
      .maybeSingle()

    if (error) throw error

    // Evita que una consulta anterior reemplace el perfil de otra sesión.
    if (solicitudActual === solicitudPerfil) {
      perfil.value = data
    }
  } catch (error) {
    console.error('Error al consultar el perfil:', error)

    if (solicitudActual === solicitudPerfil) {
      perfil.value = null
    }
  } finally {
    if (solicitudActual === solicitudPerfil) {
      cargandoPerfil.value = false
    }
  }
}

async function cerrarSesion() {
  const { error } = await supabase.auth.signOut()

  if (error) {
    console.error('Error al cerrar sesión:', error)
    return
  }

  closeMenu()
}

// Después del inicio de sesión, LoginView guarda el perfil antes de navegar.
// Este observador lo consulta al llegar a la siguiente pantalla.
watch(
  () => route.fullPath,
  () => {
    if (usuario.value && !perfil.value) {
      cargarPerfil(usuario.value.id)
    }
  },
)

onMounted(async () => {
  const { data, error } = await supabase.auth.getSession()

  if (error) {
    console.error('Error al recuperar la sesión:', error)
  }

  usuario.value = data.session?.user ?? null

  const { data: authData } = supabase.auth.onAuthStateChange(
    (_evento, session) => {
      const usuarioAnteriorId = usuario.value?.id
      const nuevoUsuario = session?.user ?? null

      usuario.value = nuevoUsuario

      if (!nuevoUsuario) {
        solicitudPerfil++
        perfil.value = null
        cargandoPerfil.value = false
      } else if (usuarioAnteriorId && usuarioAnteriorId !== nuevoUsuario.id) {
        solicitudPerfil++
        perfil.value = null
        cargandoPerfil.value = false
      }
    },
  )

  suscripcionAuth = authData.subscription

  if (usuario.value) {
    await cargarPerfil(usuario.value.id)
  }
})

onUnmounted(() => {
  suscripcionAuth?.unsubscribe()
})
</script>

<template>
  <header class="site-header">
    <div class="header-inner">
      <RouterLink
        to="/"
        class="brand"
        aria-label="BuscaTECH, ir al inicio"
        @click="closeMenu"
      >
        <span class="brand-mark" aria-hidden="true">
          <svg viewBox="0 0 32 32" fill="none">
            <path d="M7 24V8h9a6 6 0 0 1 0 12H7m9 0 8 4" />
            <path d="M22 8h4v4" />
          </svg>
        </span>

        <span class="brand-word">Busca<span>TECH</span></span>
      </RouterLink>

      <button
        v-if="!esVistaAutenticacion"
        class="menu-toggle"
        type="button"
        :aria-expanded="menuOpen"
        aria-controls="primary-navigation"
        :aria-label="menuOpen ? 'Cerrar menú' : 'Abrir menú'"
        @click="menuOpen = !menuOpen"
      >
        <span></span>
        <span></span>
      </button>

      <nav
        v-if="!esVistaAutenticacion"
        id="primary-navigation"
        class="primary-navigation"
        :class="{ 'is-open': menuOpen }"
        aria-label="Navegación principal"
      >
        <div class="nav-main">
          <RouterLink
            to="/"
            exact-active-class="is-active"
            @click="closeMenu"
          >
            Inicio
          </RouterLink>

          <RouterLink to="/catalogo" active-class="is-active" @click="closeMenu">Catálogo</RouterLink>
          <RouterLink to="/guia" active-class="is-active" @click="closeMenu">Guía</RouterLink>
          <RouterLink to="/ubicaciones" active-class="is-active" @click="closeMenu">Ubicaciones</RouterLink>
          <RouterLink to="/seguridad" active-class="is-active" @click="closeMenu">Seguridad</RouterLink>
          <RouterLink v-if="perfil?.rol === 'administrador'" to="/administracion" active-class="is-active" @click="closeMenu">Administración</RouterLink>
        </div>

        <div class="nav-account">
          <template v-if="!usuario">
            <RouterLink
              to="/login"
              class="nav-login"
              @click="closeMenu"
            >
              Iniciar sesión
            </RouterLink>

            <RouterLink
              to="/registro"
              class="button button-primary nav-register"
              @click="closeMenu"
            >
              Crear cuenta
            </RouterLink>
          </template>

          <template v-else>
            <span
              class="nav-login"
              :title="perfil?.tipo_integrante ? `Tipo de integrante: ${perfil.tipo_integrante}` : 'Perfil de usuario'"
            >
              {{ nombreUsuario }}
              <span v-if="perfil?.tipo_integrante">
                · {{ perfil.tipo_integrante }} · {{ perfil.rol || 'consulta' }}
              </span>
              <span v-else-if="cargandoPerfil">
                · Cargando perfil…
              </span>
            </span>

            <button
              type="button"
              class="button button-primary nav-register"
              @click="cerrarSesion"
            >
              Cerrar sesión
            </button>
          </template>
        </div>
      </nav>
    </div>
  </header>
</template>
