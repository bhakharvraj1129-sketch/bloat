#!/usr/bin/env bash
# Give only this runner short-lived authenticated access for account-free smoke checks.
set -euo pipefail

url=${1:?Deployment URL required}
sha=${2:?Commit SHA required}
: "${STAGING_PROJECT_ID:?}" "${VERCEL_ORG_ID:?}" "${VERCEL_TOKEN:?}"
[[ "$STAGING_PROJECT_ID" == prj_l8ukOu3jwlLGIp2NJa2F2t7BQPjX ]]
[[ "$url" =~ ^https://[a-z0-9.-]+\.vercel\.app$ ]]
[[ "$sha" =~ ^[a-f0-9]{40}$ ]]

api() {
  local path=$1
  shift
  curl -fsS --max-time 15 -H "Authorization: Bearer $VERCEL_TOKEN" "$@" "https://api.vercel.com$path?teamId=$VERCEL_ORG_ID"
}
project="/v9/projects/$STAGING_PROJECT_ID"
if ! api "$project" | jq -e '.name == "bloat-staging" and .ssoProtection.deploymentType == "all"' >/dev/null; then
  echo "::error::Vercel did not confirm that all bloat-staging deployments require authentication."
  exit 1
fi

deployment=$(api "/v13/deployments/${url#https://}")
if ! id=$(jq -er --arg sha "$sha" --arg project "$STAGING_PROJECT_ID" '
  select(.meta.commit == $sha and (.projectId // .project.id) == $project and .readyState == "READY" and .target != "production") | .id
' <<< "$deployment"); then
  echo "::error::Vercel did not confirm a ready staging Preview for the tested commit."
  exit 1
fi

read -r status redirect < <(curl -sS --max-time 15 -o /dev/null -w '%{http_code} %{redirect_url}\n' "$url/v1/version")
if [[ "$status" != 401 && ! ("$status" == 302 && "$redirect" == https://vercel.com/sso-api\?*) ]]; then
  echo "::error::Vercel Authentication did not block anonymous access (HTTP $status)."
  exit 1
fi

bypass_path="/v1/projects/$STAGING_PROJECT_ID/protection-bypass"
note="Protected staging smoke ${GITHUB_RUN_ID:?}-${GITHUB_RUN_ATTEMPT:?}"
secret_for_run() {
  api "$project" | jq -r --arg note "$note" '(.protectionBypass // {}) | to_entries[] | select(.value.note == $note) | .key'
}
cleanup() {
  local result=$? secret
  trap - EXIT
  secret=$(secret_for_run)
  if [[ -n "$secret" ]]; then
    echo "::add-mask::$secret"
    if ! jq -nc --arg secret "$secret" '{revoke:{secret:$secret,regenerate:false}}' \
      | api "$bypass_path" -X PATCH -H 'Content-Type: application/json' --retry 2 --data-binary @- >/dev/null; then
      echo "::error::Failed to revoke the one-time staging smoke credential."
      exit 1
    fi
    [[ -z "$(secret_for_run)" ]]
  fi
  exit "$result"
}
trap cleanup EXIT
[[ -z "$(secret_for_run)" ]]
if ! jq -nc --arg note "$note" '{generate:{note:$note}}' \
  | api "$bypass_path" -X PATCH -H 'Content-Type: application/json' --data-binary @- >/dev/null; then
  echo "::error::Vercel refused to issue a temporary credential for the staging smoke."
  exit 1
fi
secret=$(secret_for_run)
[[ "$secret" =~ ^[a-zA-Z0-9_-]+$ ]]
echo "::add-mask::$secret"

get() { curl -sS --max-time 15 -H "x-vercel-protection-bypass: $secret" "$url$1"; }
served=""
for attempt in 1 2 3 4 5; do
  served=$(get /v1/version | jq -er '.build' 2>/dev/null) && break
  sleep 1
done
if [[ "$served" != "$sha" ]]; then
  echo "::error::The protected version endpoint did not return the tested commit."
  exit 1
fi
sign_in=$(get /sign-in)
if ! grep -qi 'send.*code' <<< "$sign_in"; then
  echo "::error::Protected staging did not show the email-code sign-in form."
  exit 1
fi
private_denied=false
for attempt in 1 2 3 4 5; do
  if private=$(get /v1/me/state) && jq -e '.error.code == "UNAUTHENTICATED"' <<< "$private" >/dev/null 2>&1; then
    private_denied=true
    break
  fi
  sleep 1
done
if [[ "$private_denied" != true ]]; then
  echo "::error::Protected staging did not return the app's unauthenticated response for /v1/me/state."
  exit 1
fi
echo "Protected onboarding staging $url serves deployment $id, commit $sha."
