#!/usr/bin/env bash
set -uo pipefail

log=$(mktemp)
trap 'rm -f "$log"' EXIT
for attempt in 1 2 3; do
  "$@" 2>&1 | tee "$log"
  result=${PIPESTATUS[0]}
  if [ "$result" -eq 0 ]; then exit 0; fi
  if [ "$attempt" -eq 3 ] || ! grep -Eq 'Could not transfer artifact.*status code: (429|502|503|504)' "$log"; then
    exit "$result"
  fi
  echo "Temporary Maven repository failure; retrying in $((attempt * 20)) seconds."
  sleep "$((attempt * 20))"
done
