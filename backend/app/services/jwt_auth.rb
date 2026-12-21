class JWTAuth
  ALGORITHM = "HS256".freeze
  SECRET = ENV["JWT_SECRET"]
  LIFETIME = 24.hours

  def self.encode(member)
    payload = {
      member_id: member.id,
      first_name: member.first_name,
      last_name: member.last_name,
      email: member.email,
      password_fingerprint: password_fingerprint(member),
      exp: LIFETIME.from_now.to_i
    }
    JWT.encode payload, SECRET, ALGORITHM
  end

  def self.decode(token)
    return nil if token.blank?

    payload = JWT.decode(token, SECRET, true, {algorithm: ALGORITHM, required_claims: ["exp"]}).first
    member = Member.find payload["member_id"]
    return nil unless ActiveSupport::SecurityUtils.secure_compare(payload["password_fingerprint"].to_s, password_fingerprint(member))

    member
  rescue JWT::DecodeError, ActiveRecord::RecordNotFound
    nil
  end

  # Tokens stop working once the member's password changes.
  def self.password_fingerprint(member)
    OpenSSL::HMAC.hexdigest("SHA256", SECRET, member.encrypted_password)
  end
  private_class_method :password_fingerprint
end
