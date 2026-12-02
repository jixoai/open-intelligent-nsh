#!/usr/bin/env bash
# Run nsh with the pinned NSH Rust toolchain, even when a custom cargo fork is
# first on PATH. NSH builds its runner with `cargo`/`rustc`, so both are shimmed
# through rustup. Usage: scripts/nsh-with-rustup.sh <nsh args...>
set -euo pipefail

if ! command -v nsh >/dev/null 2>&1; then
  echo "nsh-with-rustup: nsh 0.8.x is required" >&2
  exit 1
fi
if ! command -v rustup >/dev/null 2>&1; then
  echo "nsh-with-rustup: rustup is required" >&2
  exit 1
fi

host="$(rustup run stable rustc -vV 2>/dev/null | sed -n 's/^host: //p')"
toolchain="${NSH_RUST_TOOLCHAIN:-1.100.1-${host:-aarch64-apple-darwin}}"

if ! rustup toolchain list | grep -q "^${toolchain}"; then
  echo "nsh-with-rustup: installing ${toolchain}" >&2
  rustup toolchain install "$toolchain" --profile minimal
fi

shim="$(mktemp -d)"
trap 'rm -rf "$shim"' EXIT
cat >"$shim/cargo" <<EOF
#!/bin/sh
exec rustup run "$toolchain" cargo "\$@"
EOF
cat >"$shim/rustc" <<EOF
#!/bin/sh
exec rustup run "$toolchain" rustc "\$@"
EOF
chmod +x "$shim/cargo" "$shim/rustc"

export PATH="$shim:$HOME/.nsh/bin:$HOME/.cargo/bin:$PATH"
export RUSTUP_TOOLCHAIN="$toolchain"
exec nsh "$@"
