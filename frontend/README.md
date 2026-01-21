# Viennify Marketplace - Frontend

Frontend de la plataforma Viennify construido con Next.js 14, TypeScript y Tailwind CSS.

## 🚀 Inicio Rápido

### Instalación

```bash
npm install
```

### Desarrollo

```bash
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000) en tu navegador.

### Build para Producción

```bash
npm run build
npm start
```

## 📁 Estructura

```
frontend/
├── app/              # App Router de Next.js 14
│   ├── layout.tsx    # Layout principal
│   ├── page.tsx      # Página principal (/)
│   └── globals.css   # Estilos globales
├── components/       # Componentes React reutilizables
├── lib/             # Utilidades y helpers
├── types/           # TypeScript types/interfaces
└── public/          # Assets estáticos
```

## 🎨 Colores de Marca

Los colores están configurados en `tailwind.config.ts`:

- `primary`: #00ffb3 (Verde-cian)
- `secondary`: #7f00b2 (Púrpura lujo)
- `accent-yellow`: #ffff00
- `accent-blue`: #2196f3

Uso en componentes:
```tsx
<div className="bg-primary text-black">...</div>
<div className="text-secondary">...</div>
```

## 📝 Convenciones

- Componentes en PascalCase: `PropertyCard.tsx`
- Hooks con prefijo `use`: `useProperties.ts`
- Types en `types/index.ts`

