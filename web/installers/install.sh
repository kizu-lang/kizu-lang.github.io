#!/bin/sh
set -eu

base=https://github.com/kizu-lang/kizu
default_version=v0.43.1
version=${KIZU_VERSION:-$default_version}
prefix=${KIZU_INSTALL_DIR:-$HOME/.local}

system=$(uname -s)
machine=$(uname -m)
if [ "$system" = Darwin ] && [ "$(sysctl -n hw.optional.arm64 2>/dev/null || true)" = 1 ]; then
    machine=arm64
fi

case "$system/$machine" in
    Darwin/arm64|Darwin/aarch64) target=darwin-arm64 ;;
    Linux/x86_64|Linux/amd64) target=linux-amd64 ;;
    Linux/aarch64|Linux/arm64) target=linux-arm64 ;;
    *)
        printf 'kizu: unsupported platform %s/%s\n' "$system" "$machine" >&2
        exit 1
        ;;
esac

if ! command -v curl >/dev/null 2>&1; then
    printf 'kizu: curl is required to download the release\n' >&2
    exit 1
fi
if ! command -v tar >/dev/null 2>&1; then
    printf 'kizu: tar is required to extract the release\n' >&2
    exit 1
fi

case "$version" in
    v[0-9]*) ;;
    [0-9]*) version=v$version ;;
    *)
        printf 'kizu: invalid KIZU_VERSION: %s\n' "$version" >&2
        exit 1
        ;;
esac
case "$version" in
    *[!a-zA-Z0-9._-]*)
        printf 'kizu: invalid KIZU_VERSION: %s\n' "$version" >&2
        exit 1
        ;;
esac

archive="kizu-${version}-${target}.tar.gz"
release="${base}/releases/download/${version}"

expected=${KIZU_SHA256:-}
if [ -z "$expected" ] && [ "$version" = "$default_version" ]; then
    case "$target" in
        darwin-arm64) expected=6ba4e37edb0532da06e58a09ff7a0a1c47bd30196cd94cc4e2cec406e5e89b72 ;;
        linux-amd64) expected=40b173db7ef53697997c31fe7cd266e3577cfa3e2db62bdeda95c5c3e0218ca3 ;;
        linux-arm64) expected=6a59f74e2633e8a1269363c8ea52c67cfcbe6ef6f62e1006232066ae18273d74 ;;
    esac
fi

temporary=$(mktemp -d "${TMPDIR:-/tmp}/kizu-install.XXXXXXXX")
trap 'rm -rf "$temporary"' EXIT HUP INT TERM

curl -fLSs --retry 3 -o "${temporary}/${archive}" "${release}/${archive}"

if [ -z "$expected" ]; then
    if curl -fLSs --retry 2 -o "${temporary}/SHA256SUMS.txt" "${release}/SHA256SUMS.txt" 2>/dev/null; then
        expected=$(awk -v file="$archive" '$2 == file || $2 == "*" file { print $1 }' "${temporary}/SHA256SUMS.txt")
    fi
fi

case "$expected" in
    ''|*[!a-fA-F0-9]*)
        printf 'kizu: missing SHA-256 checksum for %s (set KIZU_SHA256 to verify custom versions)\n' "$archive" >&2
        exit 1
        ;;
esac
if [ "${#expected}" -ne 64 ]; then
    printf 'kizu: invalid SHA-256 checksum length\n' >&2
    exit 1
fi

if command -v sha256sum >/dev/null 2>&1; then
    actual=$(sha256sum "${temporary}/${archive}" | awk '{print $1}')
elif command -v shasum >/dev/null 2>&1; then
    actual=$(shasum -a 256 "${temporary}/${archive}" | awk '{print $1}')
else
    printf 'kizu: sha256sum or shasum is required for SHA-256 verification\n' >&2
    exit 1
fi

expected_lower=$(printf '%s' "$expected" | tr 'A-F' 'a-f')
actual_lower=$(printf '%s' "$actual" | tr 'A-F' 'a-f')
if [ "$actual_lower" != "$expected_lower" ]; then
    printf 'kizu: SHA-256 verification failed for %s\n' "$archive" >&2
    printf '  expected: %s\n' "$expected_lower" >&2
    printf '  actual:   %s\n' "$actual_lower" >&2
    exit 1
fi

tar -xzf "${temporary}/${archive}" -C "$temporary"
extracted="${temporary}/kizu-${version}-${target}"
if [ ! -x "${extracted}/bin/kizu" ] || [ ! -d "${extracted}/lib/kizu" ]; then
    printf 'kizu: unexpected archive layout in %s\n' "$archive" >&2
    exit 1
fi

mkdir -p "${prefix}/bin" "${prefix}/lib"
rm -rf "${prefix}/lib/kizu.next" "${prefix}/lib/kizu.prev"
cp -R "${extracted}/lib/kizu" "${prefix}/lib/kizu.next"
if [ -d "${prefix}/lib/kizu" ]; then
    mv "${prefix}/lib/kizu" "${prefix}/lib/kizu.prev"
fi
mv "${prefix}/lib/kizu.next" "${prefix}/lib/kizu"
rm -rf "${prefix}/lib/kizu.prev"
install -m 755 "${extracted}/bin/kizu" "${prefix}/bin/kizu"

printf 'Installed kizu %s to %s/bin/kizu\n' "$version" "$prefix"
case ":$PATH:" in
    *":${prefix}/bin:"*) ;;
    *) printf 'Add this directory to PATH: %s/bin\n' "$prefix" ;;
esac
