#!/usr/bin/env bash
# SANX private content vault (AES-256, key = SANX_VAULT_KEY).  The public repo only holds p10/vault.enc.
#   unpack:  SANX_VAULT_KEY=... p10/vault.sh unpack /tmp/sanx-src
#   pack:    SANX_VAULT_KEY=... p10/vault.sh pack   /tmp/sanx-src
set -euo pipefail
: "${SANX_VAULT_KEY:?SANX_VAULT_KEY missing}"
here="$(cd "$(dirname "$0")" && pwd)"; dir="${2:?folder}"
case "$1" in
  pack)   tar -C "$dir" -czf - . | openssl enc -aes-256-cbc -pbkdf2 -iter 200000 -salt -pass env:SANX_VAULT_KEY -out "$here/vault.enc" ;;
  unpack) mkdir -p "$dir"; openssl enc -d -aes-256-cbc -pbkdf2 -iter 200000 -pass env:SANX_VAULT_KEY -in "$here/vault.enc" | tar -C "$dir" -xzf - ;;
  *) echo "pack|unpack"; exit 1 ;;
esac
