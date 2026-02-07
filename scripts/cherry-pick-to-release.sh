#!/bin/bash
# scripts/cherry-pick-to-release.sh
# Cherry-pick a commit from main to a release branch with validation.
#
# Usage: ./cherry-pick-to-release.sh <commit-sha> <release-branch>
# Example: ./cherry-pick-to-release.sh abc123 release/v2.4.0
#
# This script enforces the cherry-pick discipline:
# - Commits must exist on main before they can be cherry-picked to release
# - Uses -x flag to preserve source reference in commit message
#
# See: playbook/trunk-based-development/release-branch-protocol.md

set -e

COMMIT_SHA=$1
RELEASE_BRANCH=$2

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Validate arguments
if [ -z "$COMMIT_SHA" ] || [ -z "$RELEASE_BRANCH" ]; then
  echo -e "${RED}ERROR: Missing required arguments.${NC}"
  echo ""
  echo "Usage: ./cherry-pick-to-release.sh <commit-sha> <release-branch>"
  echo "Example: ./cherry-pick-to-release.sh abc123 release/v2.4.0"
  echo ""
  echo "Arguments:"
  echo "  <commit-sha>      The commit SHA from main to cherry-pick"
  echo "  <release-branch>  The target release branch (e.g., release/v2.4.0)"
  exit 1
fi

# Validate release branch name format
if [[ ! "$RELEASE_BRANCH" =~ ^release/v[0-9]+\.[0-9]+\.[0-9]+$ ]]; then
  echo -e "${YELLOW}WARNING: Branch name '$RELEASE_BRANCH' does not match expected format 'release/vX.Y.Z'${NC}"
  echo "Continuing anyway..."
fi

echo "Validating cherry-pick request..."
echo "  Commit: $COMMIT_SHA"
echo "  Target: $RELEASE_BRANCH"
echo ""

# Fetch latest from origin to ensure we have up-to-date refs
echo "Fetching latest from origin..."
git fetch origin main --quiet
git fetch origin "$RELEASE_BRANCH" --quiet 2>/dev/null || {
  echo -e "${RED}ERROR: Release branch '$RELEASE_BRANCH' does not exist on origin.${NC}"
  echo "Create the release branch first with:"
  echo "  git checkout main && git checkout -b $RELEASE_BRANCH && git push -u origin $RELEASE_BRANCH"
  exit 1
}

# Verify commit exists on main
echo "Verifying commit exists on main branch..."
if ! git branch -r --contains "$COMMIT_SHA" 2>/dev/null | grep -q "origin/main"; then
  echo -e "${RED}ERROR: Commit $COMMIT_SHA is not on the main branch.${NC}"
  echo ""
  echo "The cherry-pick workflow requires:"
  echo "  1. Fix bugs on main first"
  echo "  2. Verify the fix passes CI on main"
  echo "  3. Then cherry-pick to the release branch"
  echo ""
  echo "This ensures main stays the source of truth and fixes are not lost."
  exit 1
fi

echo -e "${GREEN}Commit verified on main.${NC}"
echo ""

# Store current branch to return to later
ORIGINAL_BRANCH=$(git rev-parse --abbrev-ref HEAD)

# Checkout release branch and pull latest
echo "Checking out $RELEASE_BRANCH..."
git checkout "$RELEASE_BRANCH"
git pull origin "$RELEASE_BRANCH"

# Cherry-pick with -x to add source reference
echo ""
echo "Cherry-picking $COMMIT_SHA..."
if ! git cherry-pick -x "$COMMIT_SHA"; then
  echo ""
  echo -e "${YELLOW}Cherry-pick encountered conflicts.${NC}"
  echo ""
  echo "To resolve:"
  echo "  1. Fix the conflicts in the affected files"
  echo "  2. Stage the resolved files: git add <files>"
  echo "  3. Continue the cherry-pick: git cherry-pick --continue"
  echo ""
  echo "To abort:"
  echo "  git cherry-pick --abort"
  echo "  git checkout $ORIGINAL_BRANCH"
  exit 1
fi

echo ""
echo -e "${GREEN}Cherry-pick successful!${NC}"
echo ""
echo "The commit message includes: (cherry picked from commit $COMMIT_SHA)"
echo ""
echo "Next steps:"
echo "  1. Push to origin: git push origin $RELEASE_BRANCH"
echo "  2. Verify CI passes on the release branch"
echo "  3. Return to your work: git checkout $ORIGINAL_BRANCH"
