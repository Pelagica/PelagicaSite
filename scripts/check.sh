#!/usr/bin/env bash
# Run before every push: ./scripts/check.sh
set -u
cd "$(dirname "$0")/.."
status=0

hits=$(grep -rn --include='*.html' 'TODO' . || true)
if [ -n "$hits" ]; then
  echo "Placeholders still on the site:"
  echo "$hits" | sed -E 's/<[^>]+>//g' | cut -c1-160
  status=1
fi

for f in $(find . -name '*.html' -not -path './.git/*'); do
  for ref in $(grep -oE '(href|src)="/[^"#?]*' "$f" | sed -E 's/^(href|src)="//' | sort -u); do
    path=".${ref}"
    [ -d "$path" ] && path="${path%/}/index.html"
    if [ ! -e "$path" ]; then
      echo "Broken local link in $f: $ref"
      status=1
    fi
  done
done

[ $status -eq 0 ] && echo "OK: no placeholders, no broken local links."
exit $status
