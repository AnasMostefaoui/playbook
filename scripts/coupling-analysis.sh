#!/bin/bash
# Coupling Analysis Script
# Analyzes git history to identify files that frequently change together
# Usage: ./scripts/coupling-analysis.sh [months] (default: 6)
#
# This script identifies coupling hotspots using git change history analysis.
# Change coupling (files that change together) reveals runtime coupling that
# static analysis misses. Hotspots indicate areas causing bug cascades.
#
# References:
# - CodeScene Change Coupling: https://docs.enterprise.codescene.io/versions/6.0.5/guides/technical/change-coupling.html
# - Martin Fowler Modularizing React: https://martinfowler.com/articles/modularizing-react-apps.html

set -e

MONTHS=${1:-6}
MIN_COCHANGE=${2:-2}  # Minimum co-changes to report a pair

echo "=========================================="
echo "Coupling Analysis Report"
echo "Period: Last $MONTHS months"
echo "Date: $(date +%Y-%m-%d)"
echo "Repository: $(basename "$(git rev-parse --show-toplevel)")"
echo "=========================================="

echo ""
echo "=== Most Changed Files ==="
echo "Files with the most commits indicate high activity areas."
echo "High churn often correlates with coupling and complexity."
echo ""
MOST_CHANGED=$(git log --name-only --pretty=format: --since="$MONTHS months ago" 2>/dev/null | \
  grep -E "^src/" | sort | uniq -c | sort -rn | head -20)

if [ -z "$MOST_CHANGED" ]; then
  echo "(No src/ files found in git history for this period)"
else
  echo "$MOST_CHANGED"
fi

echo ""
echo "=== Large Commits (4+ src files) ==="
echo "Commits with many files changing together indicate coupling."
echo ""
LARGE_COMMITS=$(git log --oneline --since="$MONTHS months ago" 2>/dev/null | while read -r commit msg; do
  files=$(git show --name-only --pretty=format: "$commit" 2>/dev/null | \
    grep -E "^src/" | sort -u | wc -l | tr -d ' ')
  if [ "$files" -gt 3 ]; then
    echo "$commit: $files files - $msg"
  fi
done | head -20)

if [ -z "$LARGE_COMMITS" ]; then
  echo "(No large commits found in this period)"
else
  echo "$LARGE_COMMITS"
fi

echo ""
echo "=== Cross-Feature Changes ==="
echo "Commits touching multiple features indicate boundary violations."
echo "Ideally, changes should be contained within a single feature."
echo ""
CROSS_FEATURE=$(git log --oneline --since="$MONTHS months ago" 2>/dev/null | while read -r commit msg; do
  features=$(git show --name-only --pretty=format: "$commit" 2>/dev/null | \
    grep -oE "src/(features|modules|screens)/[^/]+" | sort -u | wc -l | tr -d ' ')
  if [ "$features" -gt 1 ]; then
    feature_list=$(git show --name-only --pretty=format: "$commit" 2>/dev/null | \
      grep -oE "src/(features|modules|screens)/[^/]+" | sort -u | tr '\n' ',' | sed 's/,$//')
    echo "$commit: $features areas ($feature_list) - $msg"
  fi
done | head -20)

if [ -z "$CROSS_FEATURE" ]; then
  echo "(No cross-feature commits found in this period)"
else
  echo "$CROSS_FEATURE"
fi

echo ""
echo "=== File Co-Change Frequency ==="
echo "Top file pairs that change together (min $MIN_COCHANGE co-changes)."
echo "High frequency indicates hidden dependencies."
echo ""
COCHANGE=$(git log --name-only --pretty=format:"---COMMIT---" --since="$MONTHS months ago" 2>/dev/null | \
  awk -v min="$MIN_COCHANGE" '
    /^---COMMIT---$/ {
      for (i in files) for (j in files) if (i < j) pairs[i","j]++
      delete files
      next
    }
    /^src\// { files[$0] = 1 }
    END {
      for (pair in pairs) if (pairs[pair] >= min) print pairs[pair], pair
    }
  ' | sort -rn | head -20)

if [ -z "$COCHANGE" ]; then
  echo "(No file pairs with $MIN_COCHANGE+ co-changes found)"
else
  echo "$COCHANGE"
fi

echo ""
echo "=== Summary Statistics ==="
echo ""

# Total commits in period
TOTAL_COMMITS=$(git log --oneline --since="$MONTHS months ago" 2>/dev/null | wc -l | tr -d ' ')
echo "Total commits in period: $TOTAL_COMMITS"

# Average files per commit
if [ "$TOTAL_COMMITS" -gt 0 ]; then
  TOTAL_FILES=$(git log --name-only --pretty=format: --since="$MONTHS months ago" 2>/dev/null | \
    grep -E "^src/" | wc -l | tr -d ' ')
  AVG_FILES=$((TOTAL_FILES / TOTAL_COMMITS))
  echo "Average src files per commit: $AVG_FILES"
fi

# Commits touching multiple features percentage
MULTI_FEATURE=$(git log --oneline --since="$MONTHS months ago" 2>/dev/null | while read -r commit msg; do
  features=$(git show --name-only --pretty=format: "$commit" 2>/dev/null | \
    grep -oE "src/(features|modules|screens)/[^/]+" | sort -u | wc -l | tr -d ' ')
  if [ "$features" -gt 1 ]; then
    echo "1"
  fi
done | wc -l | tr -d ' ')

if [ "$TOTAL_COMMITS" -gt 0 ]; then
  MULTI_PCT=$((MULTI_FEATURE * 100 / TOTAL_COMMITS))
  echo "Cross-feature commits: $MULTI_FEATURE ($MULTI_PCT%)"
fi

echo ""
echo "=========================================="
echo "Analysis complete."
echo ""
echo "Hotspot Categories:"
echo "  - God components: Files in many large commits"
echo "  - Cross-cutting concerns: Files appearing across features"
echo "  - Hidden dependencies: File pairs always changing together"
echo ""
echo "Next steps:"
echo "  1. Review top changed files for complexity"
echo "  2. Investigate cross-feature changes for boundary violations"
echo "  3. Document high co-change pairs as refactoring candidates"
echo "=========================================="
