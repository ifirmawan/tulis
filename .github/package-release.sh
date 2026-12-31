#!/usr/bin/env bash
set -euo pipefail
tag=${1:?Provide a signed version tag}
fail() { echo "Release rejected: $*" >&2; exit 1; }
[[ $tag =~ ^v(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)$ ]] || fail "expected vX.Y.Z"
ref="refs/tags/$tag"
[[ $(git cat-file -t "$ref") == tag ]] || fail "an annotated tag is required"
[[ $(git cat-file tag "$ref" | sed -n '3p') == "tag $tag" ]] || fail "signed tag name mismatch"
[[ $(git rev-parse "$ref^{commit}") == "$(git rev-parse HEAD)" ]] || fail "check out the tagged commit first"

work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
export GNUPGHOME="$work/gnupg"
mkdir -m 700 "$GNUPGHOME"
gpg --batch --import .github/release-key.asc
fingerprint=0AE3132ADE5BCD5C08C27B82939BDFB11FDEC92D
signature=$(git verify-tag --raw "$ref" 2>&1) || fail "missing or invalid GPG signature"
grep -Fq "[GNUPG:] VALIDSIG $fingerprint " <<< "$signature" || fail "unexpected signing key"
echo "Verified $tag with $fingerprint"

git archive --format=zip -o "$work/package.zip" "$ref" -- \
  manifest.json inline.js rules.js worker.js popup.html popup.js options.html options.js style.css
unzip -q "$work/package.zip" -d "$work/extension"
(
  cd "$work/extension"
  node - "$tag" <<'JS'
const assert = require('node:assert/strict')
const fs = require('node:fs')
const manifest = require('./manifest.json')
assert.equal('v' + manifest.version, process.argv[2], 'Tag and manifest versions must match')
const pages = [manifest.action.default_popup, manifest.options_page]
const files = [...pages, manifest.background.service_worker,
  ...manifest.content_scripts.flatMap(script => [...script.js, ...(script.css || [])])]
for (const page of pages) {
  for (const match of fs.readFileSync(page, 'utf8').matchAll(/(?:src|href)=["']([^"']+)["']/g)) files.push(match[1])
}
for (const file of files) assert.ok(fs.existsSync(file), 'Missing extension file: ' + file)
JS
  for file in *.js; do node --check "$file"; done
)
node tests/providers.cjs
mv "$work/package.zip" "Tulis-$tag.zip"
sha256sum "Tulis-$tag.zip"
