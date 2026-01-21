# 🔧 Troubleshooting: Mapa No Se Renderiza

## Problemas Comunes y Soluciones

### 1. **El mapa muestra "Mapa no disponible"**

**Causa:** Token de Mapbox no configurado o incorrecto.

**Solución:**
1. Verifica que existe `frontend/.env.local`
2. Verifica que contiene: `NEXT_PUBLIC_MAPBOX_TOKEN=tu_token_real`
3. **IMPORTANTE:** Reinicia el servidor después de crear/modificar `.env.local`
   ```bash
   # Detén el servidor (Ctrl+C)
   # Luego reinicia
   npm run dev
   ```

**Verificar token:**
```bash
cd frontend
node scripts/check-mapbox.js
```

### 2. **Error: "Cannot find module 'mapbox-gl'"**

**Causa:** Dependencias no instaladas.

**Solución:**
```bash
cd frontend
npm install mapbox-gl @types/mapbox-gl
```

### 3. **El mapa carga pero está en blanco**

**Causa:** CSS de Mapbox no importado.

**Solución:**
Verifica que `frontend/app/globals.css` contiene:
```css
@import 'mapbox-gl/dist/mapbox-gl.css';
```

Si no está, agrégalo al final del archivo.

### 4. **Error en consola: "Invalid token"**

**Causa:** Token inválido o expirado.

**Solución:**
1. Ve a https://account.mapbox.com/access-tokens/
2. Verifica que tu token esté activo
3. Si es necesario, crea un nuevo token
4. Actualiza `.env.local` con el nuevo token
5. Reinicia el servidor

### 5. **El mapa se ve pero sin marcadores**

**Causa:** Las propiedades no tienen coordenadas válidas.

**Solución:**
Verifica que las propiedades en `mockProperties` tengan:
```typescript
location: { lat: 40.4168, lng: -3.7038 } // Coordenadas válidas
```

### 6. **Error: "process.env.NEXT_PUBLIC_MAPBOX_TOKEN is undefined"**

**Causa:** Variable de entorno no está siendo leída.

**Solución:**
1. Verifica que el archivo se llama `.env.local` (no `.env`)
2. Verifica que está en `frontend/.env.local` (no en la raíz)
3. Verifica que tiene el prefijo `NEXT_PUBLIC_`
4. Reinicia el servidor

### 7. **El mapa funciona pero es muy lento**

**Causa:** Muchas propiedades sin clustering.

**Solución:**
Implementa clustering (ver `MAPBOX_3D_DIGITAL_TWINS.md`)

## Checklist de Diagnóstico

Ejecuta este checklist para diagnosticar:

```bash
cd frontend

# 1. Verificar dependencias
npm list mapbox-gl

# 2. Verificar configuración
node scripts/check-mapbox.js

# 3. Verificar que el servidor está corriendo
# Deberías ver: "Ready on http://localhost:3000"

# 4. Abre DevTools en el navegador
# Ve a Console y busca errores relacionados con Mapbox
```

## Verificación Manual

1. **Abre la consola del navegador** (F12)
2. **Ve a la pestaña Console**
3. **Busca errores** que mencionen "mapbox" o "map"
4. **Comparte el error** para diagnóstico específico

## Errores Comunes en Consola

### "Mapbox token is invalid"
→ Token incorrecto o expirado

### "Container is not a DOM element"
→ El componente se está renderizando antes de que el DOM esté listo

### "Style is not valid"
→ El estilo del mapa no es válido (verifica la URL del estilo)

### "Network request failed"
→ Problema de conexión o token sin permisos

## Próximos Pasos

Si el mapa sigue sin funcionar:

1. Comparte el error exacto de la consola
2. Verifica que el token funciona en https://docs.mapbox.com/mapbox-gl-js/example/simple-map/
3. Revisa los logs del servidor de desarrollo

---

**Última actualización:** Noviembre 2025

