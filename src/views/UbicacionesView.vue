
<script setup>
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { supabase } from '../services/supabase'

const router = useRouter()

const sectores = ref([])
const cargando = ref(true)
const error = ref('')

function agruparObjetos(objetos, campo) {
  const grupos = new Map()

  objetos.forEach((objeto) => {
    const nombre = objeto[campo]

    if (!nombre) return

    if (!grupos.has(nombre)) {
      grupos.set(nombre, [])
    }

    grupos.get(nombre).push(objeto)
  })

  return [...grupos.entries()]
    .map(([nombre, elementos]) => ({
      nombre,
      cantidad: elementos.length,
      objetos: elementos,
    }))
    .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es', {
      numeric: true,
    }))
}

function construirEstructura(objetos) {
  return agruparObjetos(objetos, 'sector').map((sector) => {
    const estantes = agruparObjetos(
      sector.objetos,
      'estante'
    ).map((estante) => {
      const armarios = agruparObjetos(
        estante.objetos,
        'armario'
      ).map((armario) => ({
        ...armario,
        cajones: agruparObjetos(
          armario.objetos,
          'cajon'
        ),
        objetosSinCajon: armario.objetos.filter(
          (objeto) => !objeto.cajon
        ),
      }))

      return {
        ...estante,
        armarios,
        objetosSinArmario: estante.objetos.filter(
          (objeto) => !objeto.armario
        ),
      }
    })

    return {
      ...sector,
      estantes,
      objetosSinEstante: sector.objetos.filter(
        (objeto) => !objeto.estante
      ),
    }
  })
}

async function cargarUbicaciones() {
  cargando.value = true
  error.value = ''

  try {
    const { data, error: errorObjetos } = await supabase
      .from('objetos')
      .select('id, nombre, sector, estante, armario, cajon')
      .order('nombre')

    if (errorObjetos) throw errorObjetos

    sectores.value = construirEstructura(data || [])
  } catch (err) {
    console.error('Error al cargar ubicaciones:', err)
    error.value = 'No se pudieron cargar las ubicaciones. Intentá nuevamente.'
  } finally {
    cargando.value = false
  }
}

function verCatalogo(filtros) {
  router.push({
    name: 'catalogo',
    query: filtros,
  })
}

onMounted(cargarUbicaciones)
</script>

<template>
  <main class="page-width extra-page locations-page">
    <div class="locations-heading">
      <p class="eyebrow">ORGANIZACIÓN / PAÑOL</p>
      <h1>Ubicaciones del pañol</h1>
      <p class="page-intro">
        Explorá los sectores y encontrá cada herramienta según su ubicación.
        Seleccioná un cajón para consultar los objetos que contiene.
      </p>
    </div>

    <div v-if="cargando" class="locations-message">
      <span class="locations-message-icon">⌛</span>
      <strong>Cargando ubicaciones</strong>
      <p>Estamos organizando los sectores del pañol.</p>
    </div>

    <div v-else-if="error" class="safety-notice">
      {{ error }}
      <button class="location-retry" @click="cargarUbicaciones">
        Reintentar
      </button>
    </div>

    <div v-else-if="!sectores.length" class="locations-message">
      <span class="locations-message-icon">⌕</span>
      <strong>No hay ubicaciones disponibles</strong>
      <p>Cuando se registren objetos, aparecerán organizados aquí.</p>
    </div>

    <div v-else class="locations-content">
      <div class="locations-summary">
        <div>
          <span class="locations-summary-number">
            {{ sectores.length }}
          </span>
          <span>Sectores</span>
        </div>

        <div>
          <span class="locations-summary-number">
            {{ sectores.reduce((total, sector) => total + sector.cantidad, 0) }}
          </span>
          <span>Objetos ubicados</span>
        </div>
      </div>

      <section
        v-for="(sector, indice) in sectores"
        :key="sector.nombre"
        class="location-sector-card"
      >
        <header class="location-sector-header">
          <div class="location-sector-icon">
            <span>{{ String(indice + 1).padStart(2, '0') }}</span>
          </div>

          <div class="location-sector-title">
            <span class="location-sector-label">SECTOR</span>
            <h2>{{ sector.nombre }}</h2>
            <p>
              {{ sector.estantes.length }}
              {{ sector.estantes.length === 1 ? 'estante' : 'estantes' }}
            </p>
          </div>

          <div class="location-sector-count">
            <strong>{{ sector.cantidad }}</strong>
            <span>{{ sector.cantidad === 1 ? 'objeto' : 'objetos' }}</span>
          </div>
        </header>

        <div class="location-sector-body">
          <section
            v-for="estante in sector.estantes"
            :key="estante.nombre"
            class="location-shelf"
          >
            <div class="location-shelf-heading">
              <span class="location-shelf-icon">▤</span>
              <div>
                <h3>{{ estante.nombre }}</h3>
                <span>
                  {{ estante.cantidad }}
                  {{ estante.cantidad === 1 ? 'objeto' : 'objetos' }}
                </span>
              </div>
            </div>

            <div class="location-cabinets">
              <section
                v-for="armario in estante.armarios"
                :key="armario.nombre"
                class="location-cabinet"
              >
                <div class="location-cabinet-heading">
                  <span>▣</span>
                  <strong>{{ armario.nombre }}</strong>
                  <small>{{ armario.cantidad }} objetos</small>
                </div>

                <div class="location-drawers">
                  <button
                    v-for="cajon in armario.cajones"
                    :key="cajon.nombre"
                    class="location-drawer"
                    @click="verCatalogo({
                      sector: sector.nombre,
                      estante: estante.nombre,
                      armario: armario.nombre,
                      cajon: cajon.nombre,
                    })"
                  >
                    <span class="location-drawer-icon">▤</span>
                    <span class="location-drawer-name">
                      {{ cajon.nombre }}
                    </span>
                    <span class="location-drawer-count">
                      {{ cajon.cantidad }}
                      {{ cajon.cantidad === 1 ? 'objeto' : 'objetos' }}
                    </span>
                    <span class="location-drawer-action">
                      Consultar →
                    </span>
                  </button>
                </div>

                <button
                  v-if="armario.objetosSinCajon.length"
                  class="location-unassigned"
                  @click="verCatalogo({
                    sector: sector.nombre,
                    estante: estante.nombre,
                    armario: armario.nombre,
                  })"
                >
                  Ver objetos sin cajón asignado
                  ({{ armario.objetosSinCajon.length }})
                </button>
              </section>

              <button
                v-if="estante.objetosSinArmario.length"
                class="location-unassigned"
                @click="verCatalogo({
                  sector: sector.nombre,
                  estante: estante.nombre,
                })"
              >
                Ver objetos sin armario asignado
                ({{ estante.objetosSinArmario.length }})
              </button>
            </div>
          </section>

          <button
            v-if="sector.objetosSinEstante.length"
            class="location-unassigned"
            @click="verCatalogo({ sector: sector.nombre })"
          >
            Ver objetos sin estante asignado
            ({{ sector.objetosSinEstante.length }})
          </button>
        </div>
      </section>
    </div>

    <p class="catalog-footnote">
      BuscaTECH · Inventario escolar
    </p>
  </main>
</template>

<style scoped>
.locations-page {
  padding-bottom: 48px;
}

.locations-heading {
  margin-bottom: 28px;
}

.locations-heading h1 {
  margin-bottom: 10px;
}

.locations-summary {
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
  margin-bottom: 28px;
}

.locations-summary > div {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 14px 20px;
  border: 1px solid rgba(100, 100, 100, 0.2);
  border-radius: 12px;
  background: var(--surface, #fff);
}

.locations-summary-number {
  font-size: 1.5rem;
  font-weight: 800;
}

.location-sector-card {
  overflow: hidden;
  margin-bottom: 24px;
  border: 1px solid rgba(100, 100, 100, 0.22);
  border-radius: 16px;
  background: var(--surface, #fff);
}

.location-sector-header {
  display: flex;
  align-items: center;
  gap: 18px;
  padding: 22px;
  background: var(--surface-secondary, #f2f1ed);
}

.location-sector-icon {
  display: grid;
  width: 54px;
  height: 54px;
  flex-shrink: 0;
  place-items: center;
  border: 1px solid currentColor;
  border-radius: 12px;
  font-size: 1.15rem;
  font-weight: 800;
}

.location-sector-title {
  flex: 1;
  min-width: 0;
}

.location-sector-label {
  font-size: 0.72rem;
  font-weight: 800;
  letter-spacing: 0.12em;
  opacity: 0.65;
}

.location-sector-title h2 {
  margin: 3px 0;
  font-size: 1.4rem;
}

.location-sector-title p,
.location-sector-count span {
  margin: 0;
  font-size: 0.88rem;
  opacity: 0.7;
}

.location-sector-count {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
}

.location-sector-count strong {
  font-size: 1.4rem;
}

.location-sector-body {
  display: grid;
  gap: 20px;
  padding: 22px;
}

.location-shelf {
  padding: 18px;
  border: 1px solid rgba(100, 100, 100, 0.18);
  border-radius: 12px;
}

.location-shelf-heading {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 18px;
}

.location-shelf-icon {
  font-size: 1.8rem;
}

.location-shelf-heading h3 {
  margin: 0;
  font-size: 1.1rem;
}

.location-shelf-heading span:last-child {
  font-size: 0.85rem;
  opacity: 0.65;
}

.location-cabinets {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(230px, 1fr));
  gap: 14px;
}

.location-cabinet {
  padding: 14px;
  border-radius: 10px;
  background: var(--surface-secondary, #f5f4f0);
}

.location-cabinet-heading {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
}

.location-cabinet-heading > span {
  font-size: 1.25rem;
}

.location-cabinet-heading small {
  margin-left: auto;
  opacity: 0.65;
}

.location-drawers {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(125px, 1fr));
  gap: 9px;
}

.location-drawer {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 5px;
  min-width: 0;
  padding: 13px;
  border: 1px solid rgba(100, 100, 100, 0.25);
  border-radius: 9px;
  background: var(--surface, #fff);
  color: inherit;
  text-align: left;
  cursor: pointer;
  transition: transform 0.18s ease, border-color 0.18s ease,
    box-shadow 0.18s ease;
}

.location-drawer:hover {
  transform: translateY(-3px);
  border-color: var(--color-primary, #9b7040);
  box-shadow: 0 5px 14px rgba(0, 0, 0, 0.08);
}

.location-drawer:focus-visible,
.location-unassigned:focus-visible {
  outline: 3px solid var(--color-primary, #9b7040);
  outline-offset: 3px;
}

.location-drawer-icon {
  font-size: 1.5rem;
}

.location-drawer-name {
  font-weight: 800;
}

.location-drawer-count {
  font-size: 0.82rem;
  opacity: 0.7;
}

.location-drawer-action {
  margin-top: 5px;
  font-size: 0.82rem;
  font-weight: 700;
}

.location-unassigned {
  padding: 10px 12px;
  border: 1px dashed rgba(100, 100, 100, 0.4);
  border-radius: 8px;
  background: transparent;
  color: inherit;
  text-align: left;
  cursor: pointer;
}

.location-unassigned:hover {
  border-color: var(--color-primary, #9b7040);
}

.locations-message {
  padding: 50px 20px;
  border: 1px solid rgba(100, 100, 100, 0.2);
  border-radius: 14px;
  text-align: center;
}

.locations-message-icon {
  display: block;
  margin-bottom: 12px;
  font-size: 2rem;
}

.locations-message p {
  opacity: 0.7;
}

.location-retry {
  display: block;
  margin: 15px auto 0;
  padding: 9px 16px;
  border: 1px solid currentColor;
  border-radius: 8px;
  background: transparent;
  color: inherit;
  cursor: pointer;
}

@media (max-width: 600px) {
  .location-sector-header {
    gap: 12px;
    padding: 16px;
  }

  .location-sector-body {
    padding: 12px;
  }

  .location-shelf {
    padding: 12px;
  }

  .location-sector-count {
    font-size: 0.8rem;
  }

  .location-cabinets {
    grid-template-columns: 1fr;
  }
}

/* =========================================
   MEJORA DE CONTRASTE - UBICACIONES
   ========================================= */

.locations-page {
  background: #f0eee8;
  border-radius: 16px;
}

.location-sector-card {
  background: #fffefa;
  border-color: #d2cec3;
  box-shadow: 0 4px 14px rgba(45, 40, 30, 0.06);
}

.location-sector-header {
  background: #e4e0d6;
  border-bottom: 1px solid #d0cabc;
}

.location-sector-icon {
  background: #f8f6f0;
  border-color: #b9ad99;
}

.location-sector-body {
  background: #fffefa;
}

.location-shelf {
  background: #efede6;
  border-color: #d3cec2;
}

.location-cabinet {
  background: #e2dfd6;
  border: 1px solid #ccc6b9;
}

.location-drawer {
  background: #fffefa;
  border-color: #c9c2b5;
  box-shadow: 0 2px 5px rgba(45, 40, 30, 0.05);
}

.location-drawer:hover {
  background: #f4efe4;
  border-color: #94734b;
  box-shadow: 0 5px 12px rgba(45, 40, 30, 0.12);
}

.locations-summary > div {
  background: #fffefa;
  border-color: #d2cec3;
}
</style>
