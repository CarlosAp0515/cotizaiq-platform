# Frontend - CotizaIQ (React + TypeScript + Tailwind CSS)

Aplicación web de **CotizaIQ | Mercado inteligente** organizada por carriles de feature para evitar conflictos entre el equipo.

## Estructura por carriles

```text
frontend/src/
├── components/
│   ├── layout/      # Sidebar escritorio, navegación móvil y contenedor
│   └── ui/          # Logo SVG y badges accesibles
├── features/
│   ├── productos/   # Buscador por nombre o EAN y presentación exacta (HU-02)
│   ├── lista/       # Carril de @KevinLise: Mi lista (HU-03 implementada con borrador local; HU-04 pendiente)
│   ├── preferencias/# Carril de @KevinLise: Preferencias de sucursales y costos (HU-05 con seed demo y respaldo local)
│   ├── comparador/  # Carril de @CAMC2901 (HU-07)
│   ├── recorrido/   # Carril de @CAMC2901 (HU-08)
│   └── historial/   # Carril de @CAMC2901 (HU-10)
├── services/        # Contratos HT-05, catálogos demo (productos/sucursales), contextos y borrador de Mi lista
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
