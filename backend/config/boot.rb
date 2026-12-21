ENV["BUNDLE_GEMFILE"] ||= File.expand_path("../Gemfile", __dir__)

require "bundler/setup" # Set up gems listed in the Gemfile.
require "bootsnap/setup" # Speed up boot time by caching expensive operations.
# Rails 7.0 relies on concurrent-ruby loading Logger, which it stopped doing in 1.3.5.
require "logger"
