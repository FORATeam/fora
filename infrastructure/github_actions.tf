# GitHub Actions deploys reach the server over SSH. Each deploy job assumes this role through GitHub's OIDC provider,
# opens port 22 to its runner's IP and closes it again when the job ends, so the port need not be open to the internet.

resource "aws_iam_openid_connect_provider" "github_actions" {
  url            = "https://token.actions.githubusercontent.com"
  client_id_list = ["sts.amazonaws.com"]
  # AWS validates GitHub's tokens through its own trusted CAs; the API still requires a thumbprint.
  thumbprint_list = ["6938fd4d98bab03faadb97b34396831e3780aea1"]
  tags            = local.tags
}

data "aws_iam_policy_document" "staging_deploy_trust" {
  statement {
    actions = ["sts:AssumeRoleWithWebIdentity"]

    principals {
      type        = "Federated"
      identifiers = [aws_iam_openid_connect_provider.github_actions.arn]
    }

    condition {
      test     = "StringEquals"
      variable = "token.actions.githubusercontent.com:aud"
      values   = ["sts.amazonaws.com"]
    }

    # The repository uses immutable subject claims, which carry the owner and repository ids.
    condition {
      test     = "StringEquals"
      variable = "token.actions.githubusercontent.com:sub"
      values   = ["repo:FORATeam@353012945/fora@538420714:environment:staging"]
    }
  }
}

data "aws_iam_policy_document" "staging_deploy_ssh" {
  statement {
    actions = [
      "ec2:AuthorizeSecurityGroupIngress",
      "ec2:RevokeSecurityGroupIngress",
    ]
    resources = [
      "arn:aws:ec2:${var.aws_region}:${data.aws_caller_identity.current.account_id}:security-group/${module.staging.ssh_security_group_id}",
    ]
  }

  # Lets a deploy find rules left behind by a job that was killed before it could close them.
  statement {
    actions   = ["ec2:DescribeSecurityGroupRules"]
    resources = ["*"]
  }
}

resource "aws_iam_role" "staging_deploy" {
  name               = "${var.project_name}-staging-github-deploy"
  assume_role_policy = data.aws_iam_policy_document.staging_deploy_trust.json
  tags               = local.tags
}

resource "aws_iam_role_policy" "staging_deploy_ssh" {
  name   = "open-ssh-to-runner"
  role   = aws_iam_role.staging_deploy.id
  policy = data.aws_iam_policy_document.staging_deploy_ssh.json
}

output "staging_deploy_role_arn" {
  value = aws_iam_role.staging_deploy.arn
}

output "staging_ssh_security_group_id" {
  value = module.staging.ssh_security_group_id
}
