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
api "$project" | jq -e '.name == "bloat-staging" and .ssoProtection.deploymentType == "all"' >/dev/null

deployment=$(api "/v13/deployments/${url#https://}")
id=$(jq -er --arg sha "$sha" --arg project "$STAGING_PROJECT_ID" '
  select(.meta.commit == $sha and (.projectId // .project.id) == $project and .readyState == "READY" and .target != "production") | .id
' <<< "$deployment")

read -r status redirect < <(curl -sS --max-time 15 -o /dev/null -w '%{http_code} %{redirect_url}\n' "$url/v1/version")
if [[ "$status" != 401 && ! ("$status" == 302 && "$redirect" == https://vercel.com/sso-api\?*) ]]; then
  echo "::error::Vercel Authentication did not block anonymous access (HTTP $status)."
  exit 1
fi

secret=$(openssl rand -hex 32)
echo "::add-mask::$secret"
bypass_path="/v1/projects/$STAGING_PROJECT_ID/protection-bypass"
cleanup() {
  local result=$?
  trap - EXIT
  if ! jq -nc --arg secret "$secret" '{revoke:{secret:$secret,regenerate:false}}'     | api "$bypass_path" -X PATCH -H 'Content-Type: application/json' --retry 2 --data-binary @- >/dev/null; then
    echo "::error::Failed to revoke the one-time staging smoke credential."
    exit 1
  fi
  api "$project" | jq -e --arg secret "$secret" '(.protectionBypass // {} | has($secret) | not)' >/dev/null
  exit "$result"
}
trap cleanup EXIT
jq -nc --arg secret "$secret" '{generate:{secret:$secret,note:"Temporary protected staging smoke check",isEnvVar:false}}'   | api "$bypass_path" -X PATCH -H 'Content-Type: application/json' --data-binary @- >/dev/null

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
grep -qi 'send.*code' <<< "$sign_in"
get /v1/me/state | jq -e '.error.code == "UNAUTHENTICATED"' >/dev/null
echo "Protected onboarding staging $url serves deployment $id, commit $sha."
