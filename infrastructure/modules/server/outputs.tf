output "ec2_instance_id" {
  value = aws_instance.server.id
}

output "ec2_instance_ip" {
  value = aws_eip.elastic_ip.public_ip
}

output "ssh_security_group_id" {
  value = aws_security_group.site_server_ssh_security_group.id
}
