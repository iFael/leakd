# Pasta dos programas do Postgres (o Ubuntu guarda em /usr/lib/postgresql/<versão>/bin).
# Usa a versão mais nova instalada, ou a pasta informada em PG_BIN.
postgres_bin() {
  local bin="${PG_BIN:-$(ls -d /usr/lib/postgresql/*/bin 2>/dev/null | sort -V | tail -n 1)}"
  if [ ! -x "$bin/pg_dump" ]; then
    echo "Postgres não encontrado. Instale o Postgres ou informe a pasta em PG_BIN." >&2
    return 1
  fi
  echo "$bin"
}
