// Script para verificar configuración de Mapbox
// Ejecutar con: node scripts/check-mapbox.js

const fs = require('fs')
const path = require('path')

console.log('🔍 Verificando configuración de Mapbox...\n')

// 1. Verificar .env.local
const envPath = path.join(__dirname, '..', '.env.local')
if (fs.existsSync(envPath)) {
  console.log('✅ Archivo .env.local encontrado')
  const envContent = fs.readFileSync(envPath, 'utf8')
  if (envContent.includes('NEXT_PUBLIC_MAPBOX_TOKEN')) {
    const tokenMatch = envContent.match(/NEXT_PUBLIC_MAPBOX_TOKEN=(.+)/)
    if (tokenMatch && tokenMatch[1] && tokenMatch[1] !== 'pk.eyJ1IjoicmljaGFyZDQ0NCIsImEiOiJjbWlkNDQ5b3AwMmQ5Mm5xMW1qaHk1Y2dmIn0.USFurTnPUGAxEKugkp_Wiw') {
      console.log('✅ Token de Mapbox configurado')
      console.log(`   Token: ${tokenMatch[1].substring(0, 20)}...`)
    } else {
      console.log('❌ Token de Mapbox NO configurado correctamente')
      console.log('   Asegúrate de que NEXT_PUBLIC_MAPBOX_TOKEN tenga un valor válido')
    }
  } else {
    console.log('❌ NEXT_PUBLIC_MAPBOX_TOKEN no encontrado en .env.local')
  }
} else {
  console.log('❌ Archivo .env.local NO encontrado')
  console.log('   Crea el archivo frontend/.env.local con:')
  console.log('   NEXT_PUBLIC_MAPBOX_TOKEN=tu_token_aqui')
}

// 2. Verificar dependencias
const packageJsonPath = path.join(__dirname, '..', 'package.json')
if (fs.existsSync(packageJsonPath)) {
  const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'))
  if (packageJson.dependencies && packageJson.dependencies['mapbox-gl']) {
    console.log(`✅ mapbox-gl instalado (v${packageJson.dependencies['mapbox-gl']})`)
  } else {
    console.log('❌ mapbox-gl NO instalado')
    console.log('   Ejecuta: npm install mapbox-gl')
  }
  
  if (packageJson.devDependencies && packageJson.devDependencies['@types/mapbox-gl']) {
    console.log(`✅ @types/mapbox-gl instalado`)
  } else {
    console.log('⚠️  @types/mapbox-gl NO instalado (opcional pero recomendado)')
  }
}

// 3. Verificar CSS
const globalsCssPath = path.join(__dirname, '..', 'app', 'globals.css')
if (fs.existsSync(globalsCssPath)) {
  const cssContent = fs.readFileSync(globalsCssPath, 'utf8')
  if (cssContent.includes('mapbox-gl/dist/mapbox-gl.css')) {
    console.log('✅ CSS de Mapbox importado en globals.css')
  } else {
    console.log('❌ CSS de Mapbox NO importado')
    console.log('   Agrega al final de app/globals.css:')
    console.log("   @import 'mapbox-gl/dist/mapbox-gl.css';")
  }
}

console.log('\n📝 Pasos siguientes:')
console.log('1. Obtén tu token en: https://www.mapbox.com')
console.log('2. Agrega NEXT_PUBLIC_MAPBOX_TOKEN=tu_token en frontend/.env.local')
console.log('3. Reinicia el servidor de desarrollo (npm run dev)')
console.log('4. Verifica la consola del navegador para errores')

