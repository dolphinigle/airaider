#!/usr/bin/env bash
# Preview or explicitly launch a finite cohort of mapped combat looks.
set -euo pipefail
here=$(cd -- "$(dirname -- "$0")" && pwd)
exec "${PYTHON:-python3}" "$here/production-cohort.py" "$@"
