#!/bin/sh
# Publish the extension payload on its own branch, for consumers to vendor with
#   git subtree add --prefix=_extensions/Pat-Laub/print-media <repo> <tag> --squash
# The tag is the version in _extension.yml.
set -eu

PREFIX=_extensions/Pat-Laub/print-media
BRANCH=dist
TAG=v$(git show "HEAD:$PREFIX/_extension.yml" | sed -n 's/^version: //p')
if git rev-parse --verify --quiet "refs/tags/$TAG" >/dev/null; then
  echo "$TAG is already released; raise the version in _extension.yml"; exit 1
fi

tree=$(git rev-parse "HEAD:$PREFIX")
if parent=$(git rev-parse --verify --quiet "$BRANCH"); then
  [ "$(git rev-parse "$parent^{tree}")" = "$tree" ] && {
    echo "payload unchanged since $BRANCH; nothing to release"; exit 1; }
  commit=$(git commit-tree "$tree" -p "$parent" -m "$TAG")
else
  commit=$(git commit-tree "$tree" -m "$TAG")
fi
git branch -f "$BRANCH" "$commit"
git tag "$TAG" "$commit"
echo "$BRANCH -> $commit  ($TAG)"
git ls-tree --name-only "$commit"
