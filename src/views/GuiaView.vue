<script setup>
import { computed, ref } from 'vue'

const busqueda = ref('')
const areaSeleccionada = ref('Todas')
const herramientas = [
  {
    nombre: 'Multímetro digital', area: 'Electricidad', tipo: 'Medición',
    funcion: 'Medir magnitudes eléctricas como tensión, corriente y resistencia.',
    usos: ['Comprobar la tensión de una fuente.', 'Verificar continuidad en un conductor.', 'Medir resistencia con el circuito desconectado.'],
    cuidados: ['Seleccionar la función y escala antes de conectar las puntas.', 'Conectar las puntas en las entradas correctas.', 'No medir resistencia en un circuito energizado.'],
    seguridad: 'Para mediciones eléctricas, verificar la categoría y los límites indicados por el fabricante. No intervenir instalaciones energizadas sin autorización y supervisión.'
  },
  {
    nombre: 'Pinza universal', area: 'Herramientas generales', tipo: 'Sujeción',
    funcion: 'Sujetar, doblar y manipular piezas pequeñas y conductores.',
    usos: ['Sostener piezas durante un trabajo manual.', 'Doblar alambres de pequeño diámetro.', 'Manipular elementos que no requieran una herramienta especializada.'],
    cuidados: ['Mantener las mordazas limpias.', 'No utilizarla como martillo ni como llave.', 'Evitar aplicar fuerza superior a su capacidad.'],
    seguridad: 'No cortar ni sujetar conductores energizados. Usar protección ocular cuando exista riesgo de proyección de partículas.'
  },
  {
    nombre: 'Destornillador Phillips', area: 'Herramientas generales', tipo: 'Ajuste',
    funcion: 'Ajustar y aflojar tornillos con ranura en cruz.',
    usos: ['Ajustar tornillos Phillips.', 'Desmontar tapas y componentes compatibles.', 'Realizar ajustes manuales de baja fuerza.'],
    cuidados: ['Elegir una punta del tamaño correcto.', 'No usarlo como palanca o cincel.', 'No utilizarlo si el mango o la punta están dañados.'],
    seguridad: 'Mantener la pieza firme y orientar la herramienta lejos del cuerpo. Desenergizar equipos antes de abrirlos.'
  },
  {
    nombre: 'Llave fija', area: 'Mecánica', tipo: 'Ajuste',
    funcion: 'Ajustar o aflojar tuercas y bulones de una medida determinada.',
    usos: ['Aflojar tuercas hexagonales.', 'Ajustar uniones roscadas.', 'Sujetar una tuerca mientras se trabaja sobre el bulón.'],
    cuidados: ['Usar la medida exacta.', 'Apoyar completamente la llave sobre la tuerca.', 'No agregar tubos para aumentar la fuerza.'],
    seguridad: 'Aplicar fuerza de manera controlada y mantener las manos alejadas de bordes y puntos de atrapamiento.'
  },
  {
    nombre: 'Alicate de corte', area: 'Electricidad', tipo: 'Corte',
    funcion: 'Cortar alambres y conductores compatibles con su capacidad.',
    usos: ['Cortar alambre fino.', 'Recortar extremos de conductores desconectados.', 'Retirar sobrantes de material en trabajos de montaje.'],
    cuidados: ['No superar el diámetro indicado.', 'Mantener el filo limpio y sin mellas.', 'No golpear la herramienta para cortar.'],
    seguridad: 'Nunca cortar conductores energizados. Usar protección ocular y orientar el extremo cortado lejos de otras personas.'
  },
  {
    nombre: 'Martillo', area: 'Mecánica', tipo: 'Golpe',
    funcion: 'Transmitir impactos controlados sobre piezas o elementos adecuados.',
    usos: ['Introducir o retirar elementos compatibles.', 'Realizar trabajos de ajuste que requieran golpes leves.', 'Trabajar con punzones o accesorios apropiados.'],
    cuidados: ['Revisar que la cabeza esté firmemente unida al mango.', 'No utilizarlo si presenta fisuras o deformaciones.', 'Elegir el peso adecuado para el trabajo.'],
    seguridad: 'Utilizar protección ocular, asegurar la pieza y comprobar que no haya personas en la trayectoria del golpe.'
  },
  {
    nombre: 'Protoboard', area: 'Electricidad', tipo: 'Montaje',
    funcion: 'Armar y probar circuitos electrónicos sin realizar soldaduras.',
    usos: ['Prototipar circuitos de baja tensión.', 'Conectar componentes mediante cables puente.', 'Modificar conexiones durante pruebas.'],
    cuidados: ['Respetar los límites de tensión y corriente.', 'Evitar insertar terminales demasiado gruesos.', 'Desconectar la alimentación antes de modificar conexiones.'],
    seguridad: 'Utilizar fuentes adecuadas para prácticas educativas. No conectar directamente a la red eléctrica.'
  },
  {
    nombre: 'Cinta métrica', area: 'Mecánica', tipo: 'Medición',
    funcion: 'Medir longitudes y distancias en piezas y superficies.',
    usos: ['Medir dimensiones de materiales.', 'Marcar distancias para cortes o perforaciones.', 'Comprobar medidas de montaje.'],
    cuidados: ['Mantener la cinta alineada con la superficie.', 'No liberar el retorno de golpe.', 'Limpiar y secar antes de guardarla.'],
    seguridad: 'Evitar que el extremo metálico golpee la mano o el rostro durante el enrollado.'
  },
  {
    nombre: 'Llave Allen', area: 'Mecánica', tipo: 'Ajuste',
    funcion: 'Ajustar tornillos con alojamiento hexagonal interior.',
    usos: ['Montar estructuras con tornillos Allen.', 'Ajustar componentes de máquinas y dispositivos.', 'Aflojar fijaciones compatibles.'],
    cuidados: ['Seleccionar la medida exacta.', 'Introducir la llave hasta el fondo.', 'No usar una llave deformada.'],
    seguridad: 'Evitar extensiones improvisadas y mantener estable la pieza para que la herramienta no se deslice.'
  },
  {
    nombre: 'Pelacables', area: 'Electricidad', tipo: 'Preparación',
    funcion: 'Retirar el aislamiento exterior de un conductor sin dañar el metal interno.',
    usos: ['Preparar extremos de cables para conexiones.', 'Retirar tramos cortos de aislación.', 'Trabajar con conductores del calibre compatible.'],
    cuidados: ['Ajustar la abertura al calibre del cable.', 'No utilizarlo para cortar materiales duros.', 'Mantener las cuchillas limpias.'],
    seguridad: 'Trabajar únicamente con conductores desconectados y comprobar ausencia de tensión antes de manipularlos.'
  },
  {
    nombre: 'Regla metálica', area: 'Mecánica', tipo: 'Medición',
    funcion: 'Medir y trazar longitudes cortas con una referencia rígida.',
    usos: ['Medir piezas planas.', 'Trazar líneas rectas.', 'Comprobar dimensiones durante trabajos de banco.'],
    cuidados: ['Evitar doblarla.', 'Mantener visibles las graduaciones.', 'No utilizarla como palanca.'],
    seguridad: 'Manipular los bordes con cuidado y guardarla sin dejar extremos sobresalientes.'
  },
  {
    nombre: 'Lima plana', area: 'Mecánica', tipo: 'Terminación',
    funcion: 'Desbastar y suavizar superficies mediante abrasión manual.',
    usos: ['Eliminar rebabas.', 'Ajustar bordes de piezas metálicas.', 'Mejorar la terminación de una superficie.'],
    cuidados: ['Usar siempre un mango firme.', 'Limpiar las limaduras con un cepillo adecuado.', 'No usarla como palanca o destornillador.'],
    seguridad: 'Sujetar la pieza en una morsa cuando corresponda y utilizar protección ocular.'
  },
]

const areas = ['Todas', 'Mecánica', 'Electricidad', 'Herramientas generales']
const filtradas = computed(() => herramientas.filter((herramienta) => {
  const coincideArea = areaSeleccionada.value === 'Todas' || herramienta.area === areaSeleccionada.value
  const texto = `${herramienta.nombre} ${herramienta.area} ${herramienta.tipo} ${herramienta.funcion} ${herramienta.usos.join(' ')}`.toLowerCase()
  return coincideArea && texto.includes(busqueda.value.trim().toLowerCase())
}))
</script>

<template>
  <main class="page-width extra-page guide-page">
    <p class="eyebrow">RECURSOS / CONSULTA TÉCNICA</p>
    <h1>Guía de herramientas</h1>
    <p class="page-intro">Consultá para qué sirve cada herramienta, en qué trabajos se utiliza y qué cuidados básicos requiere antes de usarla.</p>

    <section class="guide-intro-panel" aria-label="Cómo utilizar la guía">
      <div><strong>1. Identificá</strong><span>Buscá por nombre, especialidad o tipo de herramienta.</span></div>
      <div><strong>2. Consultá</strong><span>Revisá su función y ejemplos de uso.</span></div>
      <div><strong>3. Trabajá seguro</strong><span>Leé las precauciones antes de utilizarla.</span></div>
    </section>

    <div class="guide-controls">
      <label class="guide-search-label" for="guide-search">Buscar en la guía</label>
      <input id="guide-search" v-model="busqueda" class="extra-search" type="search" placeholder="Ej.: medir, cortar, multímetro…" />
      <div class="guide-filters" aria-label="Filtrar por especialidad">
        <button v-for="area in areas" :key="area" type="button" :class="['guide-filter', { 'is-active': areaSeleccionada === area }]" :aria-pressed="areaSeleccionada === area" @click="areaSeleccionada = area">{{ area }}</button>
      </div>
      <p class="guide-results" aria-live="polite">{{ filtradas.length }} {{ filtradas.length === 1 ? 'herramienta encontrada' : 'herramientas encontradas' }}</p>
    </div>

    <div v-if="filtradas.length" class="extra-grid guide-grid">
      <article v-for="herramienta in filtradas" :key="herramienta.nombre" class="extra-card guide-card">
        <div class="guide-card-top"><span class="extra-tag">{{ herramienta.area }}</span><span class="guide-type">{{ herramienta.tipo }}</span></div>
        <h2>{{ herramienta.nombre }}</h2>
        <p class="guide-function">{{ herramienta.funcion }}</p>
        <details class="guide-details">
          <summary>Ver usos y cuidados</summary>
          <div class="guide-detail-content">
            <h3>Usos habituales</h3>
            <ul><li v-for="uso in herramienta.usos" :key="uso">{{ uso }}</li></ul>
            <h3>Cuidados de la herramienta</h3>
            <ul><li v-for="cuidado in herramienta.cuidados" :key="cuidado">{{ cuidado }}</li></ul>
            <div class="guide-safety"><strong>Seguridad</strong><p>{{ herramienta.seguridad }}</p></div>
          </div>
        </details>
      </article>
    </div>
    <p v-else class="extra-empty">No se encontraron herramientas. Probá con otro nombre o especialidad.</p>

    <aside class="guide-note">
      <strong>Importante</strong>
      <p>Esta guía es material orientativo. Antes de utilizar una herramienta, verificá su estado, las indicaciones del fabricante y las instrucciones del docente o responsable del taller.</p>
      <RouterLink to="/catalogo">Consultar el catálogo y la ubicación de los objetos</RouterLink>
    </aside>
  </main>
</template>

<style scoped>
.guide-intro-panel{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:1rem;margin:1.5rem 0;padding:1.15rem;border:1px solid var(--border-color,#dfe3e8);border-radius:14px;background:var(--surface-secondary,#f7f8fa)}
.guide-intro-panel div{display:grid;gap:.3rem}.guide-intro-panel strong{font-size:.95rem}.guide-intro-panel span,.guide-results,.guide-type{font-size:.86rem;color:var(--text-muted,#667085)}
.guide-controls{display:grid;gap:.55rem;margin:1.5rem 0}.guide-search-label{font-weight:600}.guide-filters{display:flex;flex-wrap:wrap;gap:.5rem;margin-top:.4rem}.guide-filter{border:1px solid var(--border-color,#dfe3e8);border-radius:999px;padding:.55rem .9rem;background:transparent;color:inherit;cursor:pointer}.guide-filter.is-active{background:var(--text-primary,#20242b);border-color:var(--text-primary,#20242b);color:white}.guide-results{margin:0}.guide-card{display:flex;flex-direction:column;gap:.7rem}.guide-card-top{display:flex;align-items:center;justify-content:space-between;gap:.5rem}.guide-card h2{margin:.1rem 0}.guide-function{margin:0;line-height:1.55}.guide-details{margin-top:.2rem;border-top:1px solid var(--border-color,#dfe3e8);padding-top:.75rem}.guide-details summary{font-weight:600;cursor:pointer}.guide-detail-content{padding-top:.5rem}.guide-detail-content h3{font-size:.92rem;margin:1rem 0 .35rem}.guide-detail-content ul{padding-left:1.2rem;margin:.35rem 0;line-height:1.55}.guide-safety{margin-top:1rem;padding:.8rem;border-left:3px solid #c58b35;background:var(--surface-secondary,#f7f8fa);border-radius:0 8px 8px 0}.guide-safety p{margin:.3rem 0 0;line-height:1.5}.guide-note{margin-top:1.8rem;padding:1rem 1.1rem;border:1px solid var(--border-color,#dfe3e8);border-radius:12px}.guide-note p{margin:.35rem 0 .65rem;line-height:1.55}.guide-note a{font-weight:600}.guide-grid{align-items:stretch}
@media(max-width:700px){.guide-intro-panel{grid-template-columns:1fr}.guide-filter{font-size:.85rem}}
</style>
