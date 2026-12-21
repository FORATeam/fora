# Public keys for logging onto EC2 instances
# Note: Adding new keys will destroy the Bastion host and recreate it with new user data

resource "aws_key_pair" "all" {
  for_each = {
    agonzalez_vizzuality = "ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAILoDpauiYOeamw1Jh29DPm7242PdPGG0s3WeSb7gFhBG agonzalez_vizzuality"
  }
  key_name   = each.key
  public_key = each.value
}
