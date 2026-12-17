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
    printf 'Clean Architecture: %s\n  %s\n' "$message" "$file"
    printf '%s\n' "$matches"
    errors=1
  fi
}

while IFS= read -r -d '' file; do
  case "$file" in
    */domain/*)
      report_matches "$file" \
        "from ['\"](@nestjs/|typeorm|express|class-validator|class-transformer)" \
        "domain no debe depender de frameworks, persistencia ni validación HTTP."
      report_matches "$file" \
        "from ['\"][^'\"]*/(application|infrastructure|presentation)/" \
        "domain no debe depender de capas externas."
      ;;
    */application/*)
      report_matches "$file" \
        "from ['\"](@nestjs/|typeorm|[^'\"]*/(infrastructure|presentation)/)" \
        "application debe depender de contratos, no de frameworks ni adaptadores."
      ;;
    */presentation/*.controller.ts)
      report_matches "$file" \
        "(@InjectRepository|Repository<|from ['\"](@nestjs/typeorm|typeorm)['\"])" \
        "controllers no deben acceder directamente a repositorios."
      ;;
  esac
done < <(find "$source_dir" -type f -name '*.ts' -print0)

if (( errors )); then
  exit 1
fi

echo "Clean Architecture: límites verificados."
