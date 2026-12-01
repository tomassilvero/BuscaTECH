
<script setup>
import { computed, onMounted, ref } from 'vue'
import { supabase } from '../services/supabase'

const perfiles = ref([])
const ubicaciones = ref([])
const cargando = ref(true)
const mensaje = ref('')
const error = ref('')
const nombreUbicacion = ref('')
const tipoUbicacion = ref('sector')
const padreId = ref('')
const rolEditado = ref({})

const roles = [
  { value: 'consulta', label: 'Consulta' },
  { value: 'panolero', label: 'Pañolero' },
  { value: 'administrador', label: 'Administrador' },
]

const padresDisponibles = computed(() => {
  const tipos = {
    estante: 'sector',
    armario: 'estante',
    cajon: 'armario',
  }

  return ubicaciones.value.filter(
    x => x.tipo === tipos[tipoUbicacion.value]
  )
})

async function cargar() {
  cargando.value = true
  error.value = ''

  try {
    const [p, u] = await Promise.all([
      supabase
        .from('perfiles')
        .select('id,nombre,apellido,tipo_integrante,rol')
        .order('apellido'),

      supabase
        .from('ubicaciones')
        .select('id,nombre,tipo,parent_id')
        .order('nombre'),
    ])

    if (p.error) throw p.error
    if (u.error) throw u.error

    perfiles.value = p.data || []
    ubicaciones.value = u.data || []

    rolEditado.value = Object.fromEntries(
      perfiles.value.map(x => [x.id, x.rol])
    )
  } catch (e) {
    error.value =
      'No se pudieron cargar los datos. Verificá que hayas aplicado los scripts SQL y que tu usuario sea administrador.'

    console.error(e)
  } finally {
    cargando.value = false
  }
}

async function guardarRol(perfil) {
  mensaje.value = ''
  error.value = ''

  const nuevoRol = rolEditado.value[perfil.id]

  if (!nuevoRol || nuevoRol === perfil.rol) return

  const { error: e } = await supabase.rpc(
    'administrador_actualizar_rol',
    {
      p_usuario_id: perfil.id,
      p_nuevo_rol: nuevoRol,
    }
  )

  if (e) {
    error.value = 'No se pudo actualizar el rol. ' + e.message
    rolEditado.value[perfil.id] = perfil.rol
    return
  }

  mensaje.value = `Rol actualizado para ${perfil.nombre} ${perfil.apellido}.`

  await cargar()
}

async function crearUbicacion() {
  mensaje.value = ''
  error.value = ''

  if (!nombreUbicacion.value.trim()) {
    error.value = 'Ingresá un nombre para la ubicación.'
    return
  }

  if (tipoUbicacion.value !== 'sector' && !padreId.value) {
    error.value = 'Seleccioná la ubicación superior.'
    return
  }

  const { error: e } = await supabase
    .from('ubicaciones')
    .insert({
      nombre: nombreUbicacion.value.trim(),
      tipo: tipoUbicacion.value,
      parent_id: padreId.value || null,
    })

  if (e) {
    error.value = 'No se pudo crear la ubicación. ' + e.message
    return
  }

  mensaje.value = 'Ubicación creada correctamente.'
  nombreUbicacion.value = ''
  padreId.value = ''

  await cargar()
}

async function eliminarUbicacion(item) {
  if (
    !confirm(
      `¿Eliminar ${item.nombre}? Solo se podrá si no contiene ubicaciones ni objetos asociados.`
    )
  ) {
    return
  }

  const { error: e } = await supabase
    .from('ubicaciones')
    .delete()
    .eq('id', item.id)

  if (e) {
    error.value =
      'No se pudo eliminar. Puede tener elementos dependientes u objetos asociados.'
    return
  }

  mensaje.value = 'Ubicación eliminada.'

  await cargar()
}

onMounted(cargar)
</script>

<template>
  <main class="page-width extra-page">
    <p class="eyebrow">GESTIÓN / ACCESO RESTRINGIDO</p>

    <h1>Panel de administración</h1>

    <p class="page-intro">
      Administrá los permisos de las cuentas y la estructura de ubicaciones del pañol.
    </p>

    <p v-if="mensaje" class="admin-success" role="status">
      {{ mensaje }}
    </p>

    <p v-if="error" class="admin-error" role="alert">
      {{ error }}
    </p>

    <p v-if="cargando">Cargando administración…</p>

    <template v-else>
      <section class="admin-section">
        <div class="admin-heading">
          <div>
            <span class="extra-tag">CUENTAS</span>
            <h2>Usuarios y permisos</h2>
          </div>

          <span>{{ perfiles.length }} usuarios</span>
        </div>

        <div
          class="admin-user"
          v-for="perfil in perfiles"
          :key="perfil.id"
        >
          <div>
            <strong>
              {{ perfil.nombre }} {{ perfil.apellido }}
            </strong>

            <small>
              {{ perfil.tipo_integrante }} · {{ perfil.id }}
            </small>
          </div>

          <select
            v-model="rolEditado[perfil.id]"
            :aria-label="`Rol de ${perfil.nombre}`"
          >
            <option
              v-for="r in roles"
              :key="r.value"
              :value="r.value"
            >
              {{ r.label }}
            </option>
          </select>

          <button
            class="button button-secondary"
            @click="guardarRol(perfil)"
            :disabled="rolEditado[perfil.id] === perfil.rol"
          >
            Guardar
          </button>
        </div>
      </section>

      <section class="admin-section">
        <span class="extra-tag">ESTRUCTURA</span>

        <h2>Administrar ubicaciones</h2>

        <form
          class="admin-location-form"
          @submit.prevent="crearUbicacion"
        >
          <div class="form-field">
            <label for="location-type">Nivel</label>

            <select
              id="location-type"
              v-model="tipoUbicacion"
              @change="padreId = ''"
            >
              <option value="sector">Sector</option>
              <option value="estante">Estante</option>
              <option value="armario">Armario</option>
              <option value="cajon">Cajón</option>
            </select>
          </div>

          <div
            v-if="tipoUbicacion !== 'sector'"
            class="form-field"
          >
            <label for="location-parent">Dentro de</label>

            <select id="location-parent" v-model="padreId">
              <option value="">Seleccioná ubicación superior</option>

              <option
                v-for="p in padresDisponibles"
                :key="p.id"
                :value="p.id"
              >
                {{ p.nombre }}
              </option>
            </select>
          </div>

          <div class="form-field">
            <label for="location-name">Nombre</label>

            <input
              id="location-name"
              v-model.trim="nombreUbicacion"
              placeholder="Ej.: Estante 3"
            />
          </div>

          <button class="button button-primary" type="submit">
            Agregar ubicación
          </button>
        </form>

        <div class="admin-location-list">
          <div
            v-for="item in ubicaciones"
            :key="item.id"
          >
            <span>
              <strong>{{ item.nombre }}</strong>

              <small>
                {{ item.tipo }}

                <template v-if="item.parent_id">
                  · {{ ubicaciones.find(x => x.id === item.parent_id)?.nombre }}
                </template>
              </small>
            </span>

            <button
              class="text-danger"
              @click="eliminarUbicacion(item)"
            >
              Eliminar
            </button>
          </div>
        </div>
      </section>
    </template>
  </main>
</template>
