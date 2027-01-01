#!/usr/bin/env bash
# Installs the secret and workflow scanners for Linux x64 into the folder given as the argument.
# Each download is checked against a pinned SHA-256. Change a version and its checksum together.
set -euo pipefail

bin=${1:?usage: install-scanners.sh <folder>}
mkdir -p "$bin"

install() {
  local name=$1 url=$2 sha256=$3 archive
  archive=$(mktemp)
  curl --fail --silent --show-error --location --retry 3 --output "$archive" "$url"
  echo "$sha256  $archive" | sha256sum --check --quiet
  tar --extract --gzip --file "$archive" --directory "$bin" "$name"
  rm "$archive"
}

github=https://github.com
install gitleaks \
  "$github/gitleaks/gitleaks/releases/download/v8.30.1/gitleaks_8.30.1_linux_x64.tar.gz" \
  551f6fc83ea457d62a0d98237cbad105af8d557003051f41f3e7ca7b3f2470eb
install actionlint \
  "$github/rhysd/actionlint/releases/download/v1.7.12/actionlint_1.7.12_linux_amd64.tar.gz" \
  8aca8db96f1b94770f1b0d72b6dddcb1ebb8123cb3712530b08cc387b349a3d8
install zizmor \
  "$github/zizmorcore/zizmor/releases/download/v1.34.0/zizmor-x86_64-unknown-linux-gnu.tar.gz" \
  00033f081cb32597a3b65c1eb127d463fa2ea3a568ff3f0c0a0b7eeb4c0fed50
