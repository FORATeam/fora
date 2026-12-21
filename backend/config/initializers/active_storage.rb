Rails.application.config.active_storage.variant_processor = :mini_magick

# Uploads come from untrusted members. Analysis and previews feed them to ImageMagick and FFmpeg on
# attach, and the app uses neither the extracted metadata nor previews.
Rails.application.config.active_storage.analyzers = []
Rails.application.config.active_storage.previewers = []

# Backport of the ImageMagick policy activestorage 8.0.5.2 ships. MiniMagick 4 spawns ImageMagick
# with Open3, which inherits ENV; ImageMagick applies every policy.xml on this path, the host's included.
ENV["MAGICK_CONFIGURE_PATH"] = [
  Rails.root.join("config/imagemagick").to_s,
  *ENV["MAGICK_CONFIGURE_PATH"].to_s.split(File::PATH_SEPARATOR)
].uniq.reject(&:empty?).join(File::PATH_SEPARATOR)
