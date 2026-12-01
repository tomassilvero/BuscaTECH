
<script setup>
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { supabase } from '../services/supabase'
import PageHeading from '../components/PageHeading.vue'
import EstadoMensaje from '../components/EstadoMensaje.vue'

const router = useRouter()
const route = useRoute()

const mensajeExito = computed(
  () => route.query.mensaje || ''
)

const objetos = ref([])
const categorias = ref(['Todas'])
const categoriaSeleccionada = ref('Todas')
const busqueda = ref('')
const ordenSeleccionado = ref('asc')
const cargando = ref(true)
const error = ref('')
const usuarioAutenticado = ref(false)
const rolUsuario = ref('consulta')

const puedeGestionar = computed(() =>
  ['administrador', 'panolero'].includes(rolUsuario.value)
)

const filtrosUbicacion = computed(() => {
  const campos = ['sector', 'estante', 'armario', 'cajon']
  const filtros = {}

  campos.forEach((campo) => {
    const valor = route.query[campo]

    if (typeof valor === 'string' && valor.trim()) {
      filtros[campo] = valor
    }
  })

  return filtros
})

const tieneFiltroUbicacion = computed(
  () => Object.keys(filtrosUbicacion.value).length > 0
)

const descripcionUbicacion = computed(() =>
  Object.values(filtrosUbicacion.value).join(' / ')
)

const objetosFiltrados = computed(() => {
  return objetos.value.filter((objeto) => {
    const coincideCategoria =
      categoriaSeleccionada.value === 'Todas' ||
      objeto.especialidad === categoriaSeleccionada.value

    const texto = busqueda.value.toLowerCase().trim()

    const coincideBusqueda =
      (objeto.nombre || '').toLowerCase().includes(texto) ||
      (objeto.descripcion || '').toLowerCase().includes(texto) ||
      (objeto.especialidad || '').toLowerCase().includes(texto) ||
      (objeto.sector || '').toLowerCase().includes(texto)

    const coincideUbicacion = Object.entries(
      filtrosUbicacion.value
    ).every(([campo, valor]) => objeto[campo] === valor)

    return coincideCategoria && coincideBusqueda && coincideUbicacion
  })
})

const objetosOrdenados = computed(() => {
  return [...objetosFiltrados.value].sort((a, b) => {
    return ordenSeleccionado.value === 'asc'
      ? a.nombre.localeCompare(b.nombre)
      : b.nombre.localeCompare(a.nombre)
  })
})

async function cargarCatalogo() {
  cargando.value = true
  error.value = ''

  try {
    const { data, error: errorObjetos } = await supabase
      .from('objetos')
      .select(
        'id, nombre, descripcion, especialidad, sector, estante, armario, cajon, observaciones, imagen_url, creado_en'
      )
      .order('nombre', { ascending: true })

    if (errorObjetos) {
      throw errorObjetos
    }

    objetos.value = data ?? []

    const especialidades = [
      ...new Set(
        objetos.value
          .map((objeto) => objeto.especialidad)
          .filter(Boolean)
      )
    ]

    categorias.value = [
      'Todas',
      ...especialidades.sort((a, b) => a.localeCompare(b))
    ]

    if (!categorias.value.includes(categoriaSeleccionada.value)) {
      categoriaSeleccionada.value = 'Todas'
    }
  } catch (err) {
    console.error('Error al cargar el catálogo:', err)
    error.value = 'No se pudo cargar el catálogo. Intentá nuevamente.'
  } finally {
    cargando.value = false
  }
}

function verObjeto(id) {
  router.push(`/objetos/${id}`)
}

function agregarObjeto() {
  if (!usuarioAutenticado.value) return

  router.push('/objetos/nuevo')
}

function limpiarFiltroUbicacion() {
  router.push({
    name: 'catalogo',
    query: {},
  })
}

onMounted(async () => {
  await cargarCatalogo()

  const { data } = await supabase.auth.getSession()
  usuarioAutenticado.value = Boolean(data.session)

  if (data.session) {
    const { data: perfil } = await supabase
      .from('perfiles')
      .select('rol')
      .eq('id', data.session.user.id)
      .maybeSingle()

    rolUsuario.value = perfil?.rol || 'consulta'
  }

  const { data: authData } = supabase.auth.onAuthStateChange(
    (_event, session) => {
      usuarioAutenticado.value = Boolean(session)
      rolUsuario.value = 'consulta'

      if (session) {
        supabase
          .from('perfiles')
          .select('rol')
          .eq('id', session.user.id)
          .maybeSingle()
          .then(({ data: perfil }) => {
            rolUsuario.value = perfil?.rol || 'consulta'
          })
      }
    }
  )

  suscripcionAuth = authData.subscription
})

let suscripcionAuth = null

onUnmounted(() => {
  suscripcionAuth?.unsubscribe()
})
</script>

<template>
  <main class="catalog-page page-width">
    <div class="breadcrumb">
      <span>BuscaTECH</span>
      <span>/</span>
      <span>Catálogo</span>
    </div>

    <PageHeading
      eyebrow="INVENTARIO ESCOLAR / EEST N.º 1"
      title="Catálogo del pañol"
      description="Buscá herramientas, materiales y equipos y consultá dónde se encuentran."
    />

    <EstadoMensaje
      v-if="mensajeExito"
      tipo="success"
      titulo="Operación realizada"
      :mensaje="mensajeExito"
    />

    <section v-if="tieneFiltroUbicacion" class="catalog-location-filter">
      <div class="catalog-location-filter-info">
        <span class="catalog-location-filter-icon">⌖</span>

        <div>
          <span class="catalog-location-filter-label">
            UBICACIÓN SELECCIONADA
          </span>
          <strong>{{ descripcionUbicacion }}</strong>
          <small>
            Mostrando objetos de esta ubicación.
          </small>
        </div>
      </div>

      <button
        class="catalog-location-clear"
        @click="limpiarFiltroUbicacion"
      >
        Quitar filtro ×
      </button>
    </section>

    <section class="catalog-controls">
      <div class="search-box">
        <input
          v-model="busqueda"
          type="search"
          placeholder="Buscar herramientas, materiales..."
          aria-label="Buscar objetos"
        />
      </div>

      <button
        v-if="puedeGestionar"
        class="button button-primary catalog-add"
        @click="agregarObjeto"
      >
        <span>+</span>
        Agregar objeto
      </button>
    </section>

    <section class="filter-row">
      <span class="filter-label">Especialidad</span>

      <div class="filter-options">
        <button
          v-for="categoria in categorias"
          :key="categoria"
          class="filter-chip"
          :class="{ 'is-selected': categoriaSeleccionada === categoria }"
          @click="categoriaSeleccionada = categoria"
        >
          {{ categoria }}
        </button>
      </div>
    </section>

    <section class="catalog-sort">
      <label for="orden-objetos">Ordenar por</label>

      <select id="orden-objetos" v-model="ordenSeleccionado">
        <option value="asc">Nombre: A a Z</option>
        <option value="desc">Nombre: Z a A</option>
      </select>
    </section>

    <div class="catalog-results-bar">
      <span class="results-label">
        <span class="results-dot"></span>
        Resultados
      </span>

      <span class="results-count">
        {{ objetosOrdenados.length }}
        {{ objetosOrdenados.length === 1 ? 'objeto' : 'objetos' }}
      </span>
    </div>

    <EstadoMensaje
      v-if="cargando"
      tipo="info"
      titulo="Cargando catálogo"
      mensaje="Esperá un momento mientras cargamos los objetos."
    />

    <EstadoMensaje
      v-else-if="error"
      tipo="error"
      titulo="No se pudo cargar el catálogo"
      :mensaje="error"
    />

    <section v-else-if="objetosOrdenados.length" class="catalog-grid">
      <article
        v-for="objeto in objetosOrdenados"
        :key="objeto.id"
        class="catalog-card"
        @click="verObjeto(objeto.id)"
      >
        <img
          v-if="objeto.imagen_url"
          :src="objeto.imagen_url"
          :alt="`Fotografía de ${objeto.nombre}`"
          class="catalog-card-image"
        />

        <div class="catalog-card-content">
          <span class="catalog-card-category">
            {{ objeto.especialidad }}
          </span>

          <h2>{{ objeto.nombre }}</h2>

          <p v-if="objeto.descripcion">
            {{ objeto.descripcion }}
          </p>

          <p class="catalog-card-location">
            Sector: {{ objeto.sector || 'Sin especificar' }}
            · Estante: {{ objeto.estante || 'Sin especificar' }}
            · Armario: {{ objeto.armario || 'Sin especificar' }}
            <span v-if="objeto.cajon">
              · Cajón: {{ objeto.cajon }}
            </span>
          </p>
        </div>
      </article>
    </section>

    <section v-else class="catalog-empty">
      <div class="empty-illustration">
        <div class="empty-grid"></div>
        <div class="empty-shelf"></div>
        <div class="empty-tool"></div>
      </div>

      <h2>No hay objetos disponibles</h2>

      <p class="empty-copy">
        No se encontraron objetos con los filtros seleccionados.
      </p>

      <button
        v-if="tieneFiltroUbicacion"
        class="text-button"
        @click="limpiarFiltroUbicacion"
      >
        Ver todo el catálogo
      </button>

      <button
        v-else-if="usuarioAutenticado"
        class="text-button"
        @click="agregarObjeto"
      >
        Agregar el primer objeto
      </button>
    </section>

    <p class="catalog-footnote">
      BuscaTECH · Inventario escolar
    </p>
  </main>
</template>

<style scoped>
.catalog-location-filter {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  margin-bottom: 22px;
  padding: 16px 18px;
  border: 1px solid rgba(100, 100, 100, 0.25);
  border-radius: 12px;
  background: var(--surface-secondary, #f5f4f0);
}

.catalog-location-filter-info {
  display: flex;
  align-items: center;
  gap: 13px;
  min-width: 0;
}

.catalog-location-filter-icon {
  font-size: 1.8rem;
}

.catalog-location-filter-info > div {
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
}

.catalog-location-filter-label {
  font-size: 0.7rem;
  font-weight: 800;
  letter-spacing: 0.1em;
  opacity: 0.65;
}

.catalog-location-filter-info strong {
  overflow-wrap: anywhere;
}

.catalog-location-filter-info small {
  opacity: 0.7;
}

.catalog-location-clear {
  flex-shrink: 0;
  padding: 9px 12px;
  border: 1px solid rgba(100, 100, 100, 0.35);
  border-radius: 8px;
  background: var(--surface, #fff);
  color: inherit;
  font-weight: 700;
  cursor: pointer;
}

.catalog-location-clear:hover {
  border-color: var(--color-primary, #9b7040);
}

@media (max-width: 600px) {
  .catalog-location-filter {
    align-items: flex-start;
    flex-direction: column;
  }
}
</style>
