#!/usr/bin/env bash
# Decides whether CI needs to test a change. Prints `code=true` or `code=false` (for $GITHUB_OUTPUT).
#
# false when every changed file is documentation (Markdown, docs/, licences) or a package.json /
# package-lock.json change that only moves the version (a release). Anything else, or anything
# unknown, is code: when in doubt, test.
#
# Usage: code-changed.sh <base commit> [<head commit>]. With no usable base (a new branch, a first
# push), compares with where HEAD left origin/main.
set -euo pipefail

head="${2:-HEAD}"
base="${1:-}"
if [[ -z "$base" || "$base" =~ ^0+$ ]] || ! git cat-file -e "$base^{commit}" 2>/dev/null; then
  base="$(git merge-base origin/main "$head" 2>/dev/null || true)"
fi
if [[ -z "$base" ]]; then
  echo code=true
  exit 0
fi

# Whether a JSON file is the same on both sides once the given jq filter drops the version fields.
same_json() {
  local file="$1" filter="$2"
  local before after
  before="$(git show "$base:$file" 2>/dev/null | jq -S "$filter")" || return 1
  after="$(git show "$head:$file" 2>/dev/null | jq -S "$filter")" || return 1
  [[ "$before" == "$after" ]]
}

code=false
while IFS= read -r file; do
  [[ -z "$file" ]] && continue
  case "$file" in
    *.md | docs/* | LICENSE | packages/*/LICENSE | .gitignore) ;;
    package.json) same_json "$file" 'del(.version)' || code=true ;;
    packages/*/package.json) same_json "$file" 'del(.version) | del(.dependencies["postcss-sketchify"])' || code=true ;;
    package-lock.json) same_json "$file" 'del(.version) | del(.packages[""].version)' || code=true ;;
    *) code=true ;;
  esac
done < <(git diff --name-only "$base" "$head")

echo "code=$code"
