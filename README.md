# Fora

## Architecture

This project has 3 main folders:

- `backend`: Server side API
- `client`: Frontend HTML+CSS+JS code, plus a lightweight application server
- `infrastructure`: Terraform code to deploy the server infrastructure to AWS

Note that AWS is not a dependency, and both `backend` and `client` applications can be deployed on other cloud
providers.

## Deploying on AWS servers (staging + production)

Deploying both `client` and `backend` application to a server can be done using [Capistrano](https://capistranorb.com/),
which is already configured. There are preconfigured [Github Actions](https://github.com/features/actions) that will
automatically deploy both applications from key branches (`staging` and `main`) to their corresponding server
environments (`staging` and `production`).

The client deploy only runs after the `Client checks` job (type check, lint with no warnings, unit tests) and the
`Client dependency audit` job pass. The audit fails on moderate, high and critical advisories in any dependency,
development ones included; low ones only show up in its summary.

Port 22 on the server is closed to the internet. Deploy jobs reach the server over SSH: each one assumes an AWS role
through GitHub's OIDC provider (defined in `infrastructure/github_actions.tf`), opens port 22 on the server's security
group to its runner's IP with `.github/scripts/runner-ssh-access.sh`, and closes it again when the job ends. The
`staging` environment holds the secrets the jobs need: `DEPLOY_SSH_ROLE_ARN`, `DEPLOY_SSH_SECURITY_GROUP_ID`,
`DEPLOY_ENC_KEY` and `DEPLOY_KEY_PASSWORD`.

People reach the server through AWS Systems Manager instead of a public SSH port. With the AWS CLI, the
[Session Manager plugin](https://docs.aws.amazon.com/systems-manager/latest/userguide/session-manager-working-with-install-plugin.html)
and a key in the server's `authorized_keys`, add this to `~/.ssh/config` and run `ssh <instance-id>`:

```
Host i-*
  User ubuntu
  ProxyCommand sh -c "aws ssm start-session --target %h --document-name AWS-StartSSHSession --parameters 'portNumber=%p'"
```

Actions in the workflows are pinned to full commit SHAs, with the release tag in a trailing comment. Pin new actions the
same way; Dependabot opens a monthly PR to update them.
