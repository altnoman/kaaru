#!/usr/bin/env bash
# Releases the kaaru CLI everywhere in one go:
#   pnpm release:cli patch|minor|major
#
# 1. Checks the tree is clean, on main and in step with origin, and that
#    CHANGELOG.md has notes under "## CLI > ### Unreleased".
# 2. Bumps cli/package.json and turns "Unreleased" into "<version> · <date>".
# 3. Publishes to npm as `kaaru` (npm opens your browser for two-factor).
# 4. Publishes to GitHub Packages as `@rakibulism/kaaru`.
# 5. Commits, tags cli-v<version>, pushes, and creates the GitHub Release.
#
# Library changes (components, props) don't need this: pushing main deploys them.
set -euo pipefail

bump="${1:-}"
case "$bump" in patch | minor | major) ;; *)
  echo "Usage: pnpm release:cli patch|minor|major"
  exit 1
  ;;
esac

root="$(cd "$(dirname "$0")/.." && pwd)"
cd "$root"

# --- 1. preflight
if [ -n "$(git status --porcelain)" ]; then
  echo "Commit or stash your changes first; the release commit should hold only the release."
  exit 1
fi
if [ "$(git branch --show-current)" != "main" ]; then
  echo "Release from main."
  exit 1
fi
git fetch -q origin main
if [ "$(git rev-parse HEAD)" != "$(git rev-parse origin/main)" ]; then
  echo "main is not in step with origin/main. Pull or push first."
  exit 1
fi
npm whoami >/dev/null 2>&1 || { echo "Sign in to npm first: npm login"; exit 1; }

# --- 2. version and changelog
read -r version notes_file < <(node - "$bump" <<'EOF'
const fs = require("fs")
const os = require("os")
const path = require("path")
const bump = process.argv[2]
const pkgPath = "cli/package.json"
const pkg = JSON.parse(fs.readFileSync(pkgPath, "utf8"))
const [ma, mi, pa] = pkg.version.split(".").map(Number)
const next = bump === "major" ? `${ma + 1}.0.0` : bump === "minor" ? `${ma}.${mi + 1}.0` : `${ma}.${mi}.${pa + 1}`

const log = fs.readFileSync("CHANGELOG.md", "utf8")
const cliStart = log.indexOf("## CLI")
const libStart = log.indexOf("## Library")
const head = "### Unreleased\n"
const at = log.indexOf(head, cliStart)
if (cliStart < 0 || at < 0 || (libStart > 0 && at > libStart)) {
  console.error('CHANGELOG.md needs "### Unreleased" under "## CLI".')
  process.exit(1)
}
const bodyStart = at + head.length
const nextHeading = log.indexOf("\n### ", bodyStart)
const nextSection = log.indexOf("\n## ", bodyStart)
const end = [nextHeading, nextSection].filter((i) => i > 0).sort((a, b) => a - b)[0] ?? log.length
const body = log.slice(bodyStart, end).trim()
if (!body) {
  console.error('Add notes under "## CLI > ### Unreleased" in CHANGELOG.md first.')
  process.exit(1)
}
const date = new Date().toISOString().slice(0, 10)
const updated = log.slice(0, bodyStart) + `\n### ${next} · ${date}\n\n${body}\n` + log.slice(end)
fs.writeFileSync("CHANGELOG.md", updated)
pkg.version = next
fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + "\n")
const notes = path.join(os.tmpdir(), `kaaru-cli-${next}.md`)
fs.writeFileSync(notes, body + "\n")
console.log(next, notes)
EOF
)
tag="cli-v$version"
echo "Releasing $tag"

undo() {
  git checkout -- cli/package.json CHANGELOG.md
  echo "Nothing was published. The version bump is undone."
}

# --- 3. npm
if ! (cd cli && npm publish); then
  undo
  exit 1
fi

# --- 4. GitHub Packages
if ! ./scripts/publish-github.sh; then
  echo "npm has $version but GitHub Packages failed. Fix it and run ./scripts/publish-github.sh again."
  echo "Continuing with the commit and tag, since npm already has this version."
fi

# --- 5. commit, tag, push, release
git add cli/package.json CHANGELOG.md
git commit -q -m "release: kaaru CLI $version"
git tag -a "$tag" -m "kaaru CLI $version"
git -c credential.helper= -c 'credential.helper=!gh auth git-credential' push -q origin main "$tag"
gh release create "$tag" --title "kaaru CLI $version" --notes-file "$notes_file"
rm -f "$notes_file"

echo "Released $tag: npm kaaru@$version, GitHub Packages @rakibulism/kaaru@$version, tag and release on GitHub."
