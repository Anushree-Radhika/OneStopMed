$ErrorActionPreference = "Stop"

# Remove stale process overrides so backend/.env is authoritative.
Remove-Item Env:DATABASE_URL -ErrorAction SilentlyContinue

Set-Location $PSScriptRoot
python -m uvicorn app:app --host 0.0.0.0 --port 8000
