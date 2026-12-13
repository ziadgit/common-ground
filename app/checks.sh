#!/bin/sh
set -eu
URL="${1:-http://127.0.0.1:4173/}"
node smoke.mjs "$URL"
node handoff.mjs "$URL"
node verify.mjs "$URL"
node resilience.mjs "$URL"
