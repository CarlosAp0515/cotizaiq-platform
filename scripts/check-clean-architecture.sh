#!/usr/bin/env bash

set -euo pipefail

source_dir="backend/src"

if [[ ! -d "$source_dir" ]]; then
  echo "Backend aún no inicializado; auditoría de arquitectura omitida."
  exit 0
fi

errors=0

report_matches() {
  local file="$1"
  local pattern="$2"
  local message="$3"
  local matches

  matches=$(grep -nE "$pattern" "$file" || true)
  if [[ -n "$matches" ]]; then
    printf '\n❌ [Regla Clean Architecture violada]: %s\n   Archivo: %s\n' "$message" "$file"
    printf '%s\n' "$matches"
    errors=1
  fi
}

echo "🔍 Verificando límites y dependencias de Clean Architecture en $source_dir..."

# 1. Reglas de la capa DOMAIN (Lógica de negocio pura):
# - NUNCA debe importar NestJS, Express, Prisma, TypeORM, librerías HTTP ni decoradores de validación externa.
# - NUNCA debe importar capas externas (application, infrastructure, presentation).
while IFS= read -r -d '' file; do
  report_matches "$file" \
    "from ['\"](@nestjs/|@prisma/|typeorm|express|class-validator|class-transformer|supertest|axios)" \
    "Domain es puro: no debe depender de frameworks, persistencia, validación HTTP ni clientes de red."
  
  report_matches "$file" \
    "from ['\"][^'\"]*(application|infrastructure|presentation)" \
    "Domain no debe conocer capas externas (Inversión de Dependencias)."
done < <(find "$source_dir/domain" -type f -name '*.ts' 2>/dev/null || true)

# 2. Reglas de la capa APPLICATION (Casos de uso y puertos):
# - Solo debe depender de domain y contratos/interfaces.
# - NUNCA debe depender de infrastructure (DB/Prisma) ni de presentation (HTTP/Controllers).
# - NUNCA debe acoplarse a TypeORM, Prisma directo ni frameworks de transporte.
while IFS= read -r -d '' file; do
  report_matches "$file" \
    "from ['\"][^'\"]*(infrastructure|presentation)" \
    "Application debe depender solo de Domain y contratos propios, nunca de adaptadores ni controladores."
  
  report_matches "$file" \
    "from ['\"](@prisma/|typeorm|express|supertest)" \
    "Application no debe depender directamente de librerías de persistencia ni HTTP."
done < <(find "$source_dir/application" -type f -name '*.ts' 2>/dev/null || true)

# 3. Reglas de la capa PRESENTATION (Controladores, DTOs, Filtros):
# - NUNCA debe importar infrastructure directamente (persistencia, Prisma, DB).
# - Los controladores deben consumir casos de uso/servicios inyectados mediante tokens o interfaces, no acceder directo a DB.
while IFS= read -r -d '' file; do
  report_matches "$file" \
    "from ['\"][^'\"]*infrastructure/(persistence|prisma|database)" \
    "Presentation (controladores/filtros) no debe acceder directamente a la persistencia ni base de datos."
  
  report_matches "$file" \
    "(@InjectRepository|Repository<|from ['\"](@nestjs/typeorm|typeorm|@prisma/client)['\"])" \
    "Controllers/Presenters no deben inyectar ni interactuar directamente con Repositorios/Prisma."
done < <(find "$source_dir/presentation" -type f -name '*.ts' 2>/dev/null || true)

if (( errors )); then
  echo -e "\n❌ Error: Se detectaron violaciones en las fronteras de Clean Architecture."
  exit 1
fi

echo "✅ Clean Architecture: todos los límites y reglas de capas verificados con éxito."
