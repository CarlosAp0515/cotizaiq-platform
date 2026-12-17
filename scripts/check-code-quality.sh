#!/usr/bin/env bash

set -euo pipefail

echo "====================================================="
echo "🧪 [Quality Check] Verificando Calidad de Código"
echo "====================================================="

errors=0

# 1. Auditoría de Clean Architecture
echo -e "\n1️⃣ Comprobando límites de Clean Architecture..."
if ! bash scripts/check-clean-architecture.sh; then
  echo "❌ Falló el check de Clean Architecture."
  errors=1
fi

# 2. Verificaciones en Backend
if [[ -d "backend" && -f "backend/package.json" ]]; then
  echo -e "\n2️⃣ Comprobando calidad de código en Backend (TypeScript + NestJS)..."
  cd backend

  echo "   🔹 Typecheck (tsc --noEmit)..."
  if ! npm run typecheck; then
    echo "❌ Error en verificación de tipos TypeScript."
    errors=1
  fi

  echo "   🔹 Linter (ESLint)..."
  if ! npm run lint; then
    echo "❌ Error en análisis estático de código (ESLint)."
    errors=1
  fi

  echo "   🔹 Formateo de código (Prettier)..."
  if ! ./node_modules/.bin/prettier --check "src/**/*.ts" "test/**/*.ts"; then
    echo "❌ Error de formato de código detectado."
    errors=1
  fi

  echo "   🔹 Pruebas unitarias (Jest)..."
  if ! npm test -- --silent; then
    echo "❌ Pruebas unitarias fallaron."
    errors=1
  fi

  echo "   🔹 Build de producción (Nest build)..."
  if ! npm run build; then
    echo "❌ Falló la compilación de producción del backend."
    errors=1
  fi

  echo "   🔹 Auditoría de dependencias (npm audit)..."
  if ! npm audit --audit-level=high; then
    echo "❌ Se encontraron vulnerabilidades altas o críticas en dependencias."
    errors=1
  fi

  cd ..
fi

echo -e "\n====================================================="
if (( errors )); then
  echo "❌ FALLÓ el control de calidad de código."
  exit 1
else
  echo "✅ ¡TODOS los checks de Clean Architecture y Calidad pasaron exitosamente!"
fi
echo "====================================================="
