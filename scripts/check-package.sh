#!/bin/sh
# Packs the package and checks the tarball, the way someone installing it gets it.
set -e

root=$PWD
dir=$(mktemp -d)
trap 'rm -rf "$dir"' EXIT

npm pack --pack-destination "$dir" # builds first, with prepack
mv "$dir"/*.tgz "$dir/package.tgz"

publint --strict "$dir/package.tgz"
attw "$dir/package.tgz" --profile esm-only

# Import it from outside this repository, so only its own dependencies are there.
cd "$dir"
echo "{}" > package.json
npm install --no-audit --no-fund ./package.tgz
node -e "import('$npm_package_name')"

# Its types must not add globals.
cat > globals.ts <<'TS'
import "browser-namespace";
// @ts-expect-error
globalThis.document;
// @ts-expect-error
globalThis.chrome;
TS
tsc --noEmit --module nodenext --lib es2023 --types "" --skipLibCheck globals.ts

# They must also work together with the global ones from @types/chrome.
tsc --noEmit --module nodenext --lib es2023,dom --typeRoots "$root/node_modules/@types" --types chrome \
  "node_modules/$npm_package_name/dist/index.d.ts"
