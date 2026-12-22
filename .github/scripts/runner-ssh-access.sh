#!/usr/bin/env bash
# Opens or closes port 22 on the deploy server's security group for this runner's public IP.
# Usage: runner-ssh-access.sh open|close. Needs AWS credentials for the deploy role and SECURITY_GROUP_ID.
set -euo pipefail

: "${SECURITY_GROUP_ID:?}"
description="github-actions-deploy"

case "${1:-}" in
  open)
    # Deploy jobs share one concurrency group, so a rule with this description can only belong to a job that was killed
    # before it could close it.
    read -r -a stale < <(aws ec2 describe-security-group-rules \
      --filters "Name=group-id,Values=$SECURITY_GROUP_ID" \
      --query "SecurityGroupRules[?Description=='$description'].SecurityGroupRuleId" --output text) || true
    if [ "${#stale[@]}" -gt 0 ] && [ "${stale[0]}" != "None" ]; then
      aws ec2 revoke-security-group-ingress --group-id "$SECURITY_GROUP_ID" --security-group-rule-ids "${stale[@]}" >/dev/null
    fi

    ip="$(curl -fsS --retry 3 https://checkip.amazonaws.com)"
    rule_id="$(aws ec2 authorize-security-group-ingress --group-id "$SECURITY_GROUP_ID" \
      --ip-permissions "IpProtocol=tcp,FromPort=22,ToPort=22,IpRanges=[{CidrIp=$ip/32,Description=$description}]" \
      --query 'SecurityGroupRules[0].SecurityGroupRuleId' --output text)"
    echo "SSH_RULE_ID=$rule_id" >> "$GITHUB_ENV"
    ;;
  close)
    aws ec2 revoke-security-group-ingress --group-id "$SECURITY_GROUP_ID" --security-group-rule-ids "${SSH_RULE_ID:?}" >/dev/null
    ;;
  *)
    echo "usage: $0 open|close" >&2
    exit 2
    ;;
esac
