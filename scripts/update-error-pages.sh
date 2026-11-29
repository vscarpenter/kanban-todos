#!/bin/bash

set -euo pipefail

# Points CloudFront's 403 and 404 error responses at the static-export
# 404 page (out/404.html), keeping any other error responses as they are.
#
# Usage:
#   ./scripts/update-error-pages.sh [environment] [--dry-run]
#
# The environment defaults to default_environment in deploy-config.json.
# Run with --dry-run first: it prints the current and proposed error
# responses and changes nothing.
#
# Prerequisites: aws cli, jq

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
CONFIG_FILE="${SCRIPT_DIR}/../deploy-config.json"

ERROR_PAGE_PATH="/404.html"
# Short TTL so a page that starts existing after a deploy isn't hidden for long.
ERROR_CACHING_MIN_TTL=60

DRY_RUN=false
ENV_KEY=""

for arg in "$@"; do
  case "$arg" in
    --dry-run) DRY_RUN=true ;;
    -*) echo "Unknown option: $arg" >&2; exit 1 ;;
    *) ENV_KEY="$arg" ;;
  esac
done

for cmd in aws jq; do
  if ! command -v "$cmd" >/dev/null 2>&1; then
    echo "ERROR: $cmd is required." >&2
    exit 1
  fi
done

if [[ ! -f "$CONFIG_FILE" ]]; then
  echo "ERROR: File not found: $CONFIG_FILE" >&2
  exit 1
fi

if [[ -z "$ENV_KEY" ]]; then
  ENV_KEY="$(jq -r '.default_environment' "$CONFIG_FILE")"
fi

DISTRIBUTION_ID="$(jq -r --arg env "$ENV_KEY" '.environments[$env].cloudfront_distribution_id // empty' "$CONFIG_FILE")"
S3_BUCKET="$(jq -r --arg env "$ENV_KEY" '.environments[$env].s3_bucket // empty' "$CONFIG_FILE")"
DOMAIN="$(jq -r --arg env "$ENV_KEY" '.environments[$env].domain // empty' "$CONFIG_FILE")"

if [[ -z "$DISTRIBUTION_ID" || -z "$S3_BUCKET" ]]; then
  echo "ERROR: No distribution id or bucket for environment: $ENV_KEY" >&2
  exit 1
fi

echo "Environment:  $ENV_KEY"
echo "Distribution: $DISTRIBUTION_ID"

CURRENT="$(aws cloudfront get-distribution-config --id "$DISTRIBUTION_ID" 2>&1)" || {
  echo "ERROR: Failed to fetch distribution config for $DISTRIBUTION_ID" >&2
  echo "$CURRENT" >&2
  exit 1
}

ETAG="$(echo "$CURRENT" | jq -r '.ETag')"
DISTRIBUTION_CONFIG="$(echo "$CURRENT" | jq '.DistributionConfig')"

CURRENT_ERRORS="$(echo "$DISTRIBUTION_CONFIG" | jq '.CustomErrorResponses.Items // []')"

DESIRED_ERRORS="$(jq -n \
  --arg path "$ERROR_PAGE_PATH" \
  --argjson ttl "$ERROR_CACHING_MIN_TTL" \
  '[403, 404] | map({
    ErrorCode: .,
    ResponsePagePath: $path,
    ResponseCode: "404",
    ErrorCachingMinTTL: $ttl
  })'
)"

# Replace only the 403 and 404 entries; keep 5xx or other codes untouched.
UPDATED_ERRORS="$(echo "$CURRENT_ERRORS" | jq \
  --argjson desired "$DESIRED_ERRORS" \
  'map(select(.ErrorCode != 403 and .ErrorCode != 404)) + $desired | sort_by(.ErrorCode)'
)"

echo ""
echo "Current custom error responses:"
echo "$CURRENT_ERRORS" | jq .

echo ""
echo "Proposed custom error responses:"
echo "$UPDATED_ERRORS" | jq .

if [[ "$(echo "$CURRENT_ERRORS" | jq -S 'sort_by(.ErrorCode)')" == "$(echo "$UPDATED_ERRORS" | jq -S .)" ]]; then
  echo ""
  echo "No change needed. The distribution already serves $ERROR_PAGE_PATH for 403 and 404."
  exit 0
fi

# A 403/404 rewrite to another page (often /index.html) may be what makes
# directory URLs like /about/ load. Show what handles those today.
REDIRECTED_ELSEWHERE="$(echo "$CURRENT_ERRORS" | jq -r \
  --arg path "$ERROR_PAGE_PATH" \
  '.[] | select((.ErrorCode == 403 or .ErrorCode == 404) and (.ResponsePagePath // "") != "" and .ResponsePagePath != $path)
       | "  \(.ErrorCode) -> \(.ResponsePagePath) (status \(.ResponseCode))"'
)"

if [[ -n "$REDIRECTED_ELSEWHERE" ]]; then
  echo ""
  echo "WARNING: These existing entries will be replaced:"
  echo "$REDIRECTED_ELSEWHERE"
  echo "If directory URLs such as /about/ rely on them, those pages will start returning 404."
  echo "Viewer-request functions on the default behavior:"
  echo "$DISTRIBUTION_CONFIG" | jq -r '
    [(.DefaultCacheBehavior.FunctionAssociations.Items // [])[], (.DefaultCacheBehavior.LambdaFunctionAssociations.Items // [])[]]
    | map(select(.EventType == "viewer-request" or .EventType == "origin-request") | "  \(.EventType): \(.FunctionARN // .LambdaFunctionARN)")
    | if length == 0 then "  (none)" else .[] end'
  echo "Origins:"
  echo "$DISTRIBUTION_CONFIG" | jq -r '.Origins.Items[] | "  \(.Id): \(.DomainName)"'
fi

# Pointing errors at a page that isn't deployed yet would break every error response.
ERROR_PAGE_KEY="${ERROR_PAGE_PATH#/}"
if aws s3 ls "${S3_BUCKET}/${ERROR_PAGE_KEY}" >/dev/null 2>&1; then
  ERROR_PAGE_DEPLOYED=true
else
  ERROR_PAGE_DEPLOYED=false
  echo ""
  echo "WARNING: ${S3_BUCKET}/${ERROR_PAGE_KEY} was not found. Deploy the site before applying."
fi

if [[ "$DRY_RUN" == "true" ]]; then
  echo ""
  echo "DRY RUN - no changes made."
  exit 0
fi

if [[ "$ERROR_PAGE_DEPLOYED" != "true" ]]; then
  echo "ERROR: Refusing to apply until ${ERROR_PAGE_PATH} is in the bucket." >&2
  exit 1
fi

UPDATED_CONFIG="$(echo "$DISTRIBUTION_CONFIG" | jq \
  --argjson items "$UPDATED_ERRORS" \
  '.CustomErrorResponses = { Quantity: ($items | length), Items: $items }'
)"

CONFIG_FILE_TMP="$(mktemp)"
trap 'rm -f "$CONFIG_FILE_TMP"' EXIT
echo "$UPDATED_CONFIG" > "$CONFIG_FILE_TMP"

aws cloudfront update-distribution \
  --id "$DISTRIBUTION_ID" \
  --if-match "$ETAG" \
  --distribution-config "file://${CONFIG_FILE_TMP}" \
  --query 'Distribution.Status' \
  --output text

echo ""
echo "Distribution $DISTRIBUTION_ID updated. CloudFront takes a few minutes to deploy the change."
echo "Check it with: curl -sI ${DOMAIN}/does-not-exist/ (expect HTTP 404)"
