<script setup>
const recomendaciones = [
  ['Protección ocular','Utilizá anteojos de seguridad cuando exista riesgo de partículas, chispas o salpicaduras.'],
  ['Ropa y cabello','Usá ropa de trabajo ajustada y mantené el cabello recogido. Evitá accesorios sueltos.'],
  ['Electricidad','No manipules circuitos energizados sin autorización, capacitación y elementos adecuados.'],
  ['Herramientas','Revisá el estado de cada herramienta antes de usarla. No utilices elementos dañados.'],
  ['Orden del espacio','Mantené despejada la mesa de trabajo y devolvé cada elemento a su ubicación.'],
  ['Ante un incidente','Interrumpí la actividad, avisá al docente responsable y seguí el procedimiento del taller.'],
]
</script>
<template>
  <main class="page-width extra-page"><p class="eyebrow">RECURSOS / PREVENCIÓN</p><h1>Seguridad en el taller</h1>
    <p class="page-intro">Recordatorios generales para trabajar de manera ordenada y reducir riesgos. Estas indicaciones no reemplazan las instrucciones del docente ni las normas específicas de cada práctica.</p>
    <div class="safety-notice"><strong>Antes de comenzar:</strong> escuchá las indicaciones del responsable, identificá los riesgos de la tarea y verificá que contás con la protección necesaria.</div>
    <div class="extra-grid"> <article v-for="(item,i) in recomendaciones" :key="item[0]" class="extra-card"><span class="extra-number">0{{ i+1 }}</span><h2>{{ item[0] }}</h2><p>{{ item[1] }}</p></article></div>
  </main>
</template>
