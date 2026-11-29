#!/bin/bash

# Production Deployment Script for Cascade Kanban
# Deploys to S3 bucket with CloudFront invalidation

set -euo pipefail

# Configuration — override via environment variables
S3_BUCKET="${DEPLOY_S3_BUCKET:-s3://cascade.vinny.dev}"
CLOUDFRONT_DISTRIBUTION_ID="${DEPLOY_CLOUDFRONT_ID:-E1351EA4HZ20NY}"
DOMAIN="${DEPLOY_DOMAIN:-https://cascade.vinny.dev}"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
log() {
    echo -e "${GREEN}[DEPLOY]${NC} $1"
}

warn() {
    echo -e "${YELLOW}[WARN]${NC} $1"
}

error() {
    echo -e "${RED}[ERROR]${NC} $1"
    exit 1
}

info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

# Check prerequisites
check_prerequisites() {
    log "Checking prerequisites..."
    
    # Check if AWS CLI is installed
    if ! command -v aws &> /dev/null; then
        error "AWS CLI is not installed. Please install it first."
    fi
    
    # Check if AWS credentials are configured
    if ! aws sts get-caller-identity &> /dev/null; then
        error "AWS credentials not configured. Please run 'aws configure' or set environment variables."
    fi
    
    # Check if bun is available
    if ! command -v bun &> /dev/null; then
        error "bun is not installed. Please install bun first."
    fi
    
    info "✓ Prerequisites check passed"
}

# Reinstall dependencies from the lockfile on every deploy. Split out from
# build_app so the quality gate below can run before we build.
#
# A plain `bun install` reports "no changes" after version bumps yet leaves
# orphaned nested copies behind: v5.3.0 shipped four copies of Radix's
# dismissable layer, which split its module-level layer stack and froze the
# page after "Update Task". --force rewrites node_modules to match bun.lock
# exactly and takes a few seconds from the local cache.
ensure_dependencies() {
    log "Installing dependencies from the lockfile..."
    bun install --frozen-lockfile --force || error "Dependency install failed. Fix it before deploying."
}

# Run the same checks CI runs, before anything reaches S3.
# Mirrors the `quality` job in .github/workflows/ci.yml — keep the two in sync.
run_quality_gate() {
    log "Running quality gate..."

    info "Linting..."
    bun run lint || error "Lint failed. Fix it before deploying."

    info "Type checking..."
    bun run tsc --noEmit || error "Type check failed. Fix it before deploying."

    info "Running tests..."
    bun run test || error "Tests failed. Fix them before deploying."

    info "✓ Quality gate passed"
}

# Build the application
build_app() {
    log "Building application..."

    # Run build
    bun run build
    
    # Verify build output exists
    if [ ! -d "out" ]; then
        error "Build failed - 'out' directory not found"
    fi
    
    info "✓ Build completed successfully"
}

# Deploy to S3
deploy_to_s3() {
    log "Deploying to S3..."
    
    # Sync static assets with long cache
    info "Uploading static assets..."
    aws s3 sync ./out "$S3_BUCKET" \
        --delete \
        --cache-control "max-age=31536000,public" \
        --exclude "*.html" \
        --exclude "*.json" \
        --exclude "*.txt" \
        --exclude "*.xml" \
        --exclude "sw.js" \
        --exclude "manifest.json"

    # Sync HTML files with no cache
    info "Uploading HTML files..."
    aws s3 sync ./out "$S3_BUCKET" \
        --delete \
        --cache-control "max-age=0,no-cache,no-store,must-revalidate" \
        --include "*.html"

    # Sync other dynamic files with short cache
    info "Uploading dynamic files..."
    aws s3 sync ./out "$S3_BUCKET" \
        --delete \
        --cache-control "max-age=300,public" \
        --include "*.json" \
        --include "*.txt" \
        --include "*.xml"

    # Ensure service worker and manifest are never cached
    if [ -f "out/sw.js" ]; then
        info "Uploading service worker with no-cache..."
        aws s3 cp ./out/sw.js "$S3_BUCKET/sw.js" \
            --cache-control "max-age=0,no-cache,no-store,must-revalidate" \
            --content-type "application/javascript"
    fi

    if [ -f "out/manifest.json" ]; then
        info "Uploading manifest with short/no-cache..."
        aws s3 cp ./out/manifest.json "$S3_BUCKET/manifest.json" \
            --cache-control "max-age=0,no-cache,must-revalidate" \
            --content-type "application/manifest+json"
    fi
    
    info "✓ S3 deployment completed"
}

# Invalidate CloudFront cache
invalidate_cloudfront() {
    log "Invalidating CloudFront cache..."
    
    INVALIDATION_ID=$(aws cloudfront create-invalidation \
        --distribution-id "$CLOUDFRONT_DISTRIBUTION_ID" \
        --paths "/*" \
        --query 'Invalidation.Id' \
        --output text)

    info "✓ CloudFront invalidation created: $INVALIDATION_ID"

    # Wait for invalidation to complete (optional)
    if [ "${WAIT_FOR_INVALIDATION:-}" = "true" ]; then
        info "Waiting for invalidation to complete..."
        aws cloudfront wait invalidation-completed \
            --distribution-id "$CLOUDFRONT_DISTRIBUTION_ID" \
            --id "$INVALIDATION_ID"
        info "✓ Invalidation completed"
    else
        warn "Invalidation is in progress. It may take 5-15 minutes to complete."
    fi
}

# Verify deployment
verify_deployment() {
    log "Verifying deployment..."
    
    # Wait a moment for changes to propagate
    sleep 5
    
    # Check if site is accessible
    HTTP_STATUS=$(curl -s -o /dev/null -w "%{http_code}" --max-time 10 "$DOMAIN" 2>/dev/null) || true

    if [ "$HTTP_STATUS" = "200" ]; then
        info "✓ Site is accessible at $DOMAIN"
    elif [ -z "$HTTP_STATUS" ] || [ "$HTTP_STATUS" = "000" ]; then
        warn "Could not reach $DOMAIN (DNS or network issue). Verify manually."
    else
        warn "Site returned HTTP status: $HTTP_STATUS"
        warn "This might be due to CloudFront cache. Try again in a few minutes."
    fi

    # Check for specific content
    if curl -s --max-time 10 "$DOMAIN" 2>/dev/null | grep -q "Cascade"; then
        info "✓ Application content verified"
    else
        warn "Could not verify application content"
    fi

    # Test security headers
    info "Testing security headers..."
    if [ -x "./scripts/test-security-headers.sh" ]; then
        ./scripts/test-security-headers.sh || warn "Security headers test returned warnings"
    else
        warn "Security headers test script not found or not executable."
    fi
}

# Main deployment process
main() {
    info "Starting deployment to production..."
    info "Target: ${DOMAIN}"
    info "S3 Bucket: ${S3_BUCKET}"
    info "CloudFront Distribution: ${CLOUDFRONT_DISTRIBUTION_ID}"
    echo
    
    check_prerequisites
    ensure_dependencies
    run_quality_gate
    build_app
    deploy_to_s3
    invalidate_cloudfront
    verify_deployment
    
    echo
    log "🚀 Deployment completed successfully!"
    info "Your application is now live at: ${DOMAIN}"

    if [ "${WAIT_FOR_INVALIDATION:-}" != "true" ]; then
        warn "Note: CloudFront cache invalidation is in progress."
        warn "Changes may take 5-15 minutes to be visible globally."
    fi
}

# Run main function
main "$@"
