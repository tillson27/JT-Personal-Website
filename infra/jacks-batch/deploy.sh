#!/usr/bin/env bash
# Create or update the Jack's Batch API. Needs `aws login`:
#   ./infra/jacks-batch/deploy.sh
# The first run makes a token secret in .build/; keep it, or everyone is signed out.
set -euo pipefail
cd "$(dirname "$0")"
REGION=ca-central-1
STACK=jacks-batch
umask 077
mkdir -p .build
[ -s .build/token-secret ] || openssl rand -hex 32 > .build/token-secret

ACCOUNT=$(aws sts get-caller-identity --query Account --output text)
CODE_BUCKET="jacks-batch-deploy-${ACCOUNT}"
if ! aws s3api head-bucket --bucket "$CODE_BUCKET" 2>/dev/null; then
  aws s3api create-bucket --bucket "$CODE_BUCKET" --region "$REGION" \
    --create-bucket-configuration LocationConstraint="$REGION" >/dev/null
fi
aws cloudformation package --region "$REGION" --template-file template.yaml \
  --s3-bucket "$CODE_BUCKET" --output-template-file .build/packaged.yaml >/dev/null
aws cloudformation deploy --region "$REGION" --stack-name "$STACK" \
  --template-file .build/packaged.yaml --capabilities CAPABILITY_IAM --no-fail-on-empty-changeset \
  --parameter-overrides "SitePassword=${SITE_PASSWORD:-jack}" \
    "TokenSecret=$(cat .build/token-secret)"
aws cloudformation describe-stacks --region "$REGION" --stack-name "$STACK" \
  --query 'Stacks[0].Outputs' --output table
