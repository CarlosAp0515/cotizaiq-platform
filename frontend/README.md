# Frontend - CotizaIQ (React + TypeScript + Tailwind CSS)

Aplicación web de **CotizaIQ | Mercado inteligente** organizada por carriles de feature para evitar conflictos entre el equipo.

## Estructura por carriles

```text
frontend/src/
├── components/
│   ├── layout/      # Sidebar escritorio, navegación móvil y contenedor
│   └── ui/          # Logo SVG y badges accesibles
├── features/
│   ├── lista/       # Carril de @KevinLise: Mi lista (HU-03 implementada con borrador local; HU-02/HU-04 pendientes)
│   ├── preferencias/# Carril de @KevinLise (HU-05)
│   ├── comparador/  # Carril de @CAMC2901 (HU-07)
│   ├── recorrido/   # Carril de @CAMC2901 (HU-08)
│   └── historial/   # Carril de @CAMC2901 (HU-10)
├── services/        # Contratos HT-05, catálogo demo, contexto demo y borrador de Mi lista
├── styles/          # Design tokens y Tailwind CSS
└── utils/           # Formateo COP (es-CO) y fechas locales
```

## Comandos principales

```bash
npm install
npm run dev        # Servidor local Vite
npm run lint       # ESLint
npm run typecheck  # Verificación de tipos TypeScript
npm test           # Pruebas unitarias (Vitest)
npm run build      # Compilación de producción
```
