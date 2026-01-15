from sentry.preprod.utils import parse_user_agent
from sentry.testutils.cases import TestCase


class ParseUserAgentTest(TestCase):
    def test_parse_sentry_cli_only(self):
        """Test parsing user agent with only sentry-cli version."""
        user_agent = "sentry-cli/2.77.4"
        result = parse_user_agent(user_agent)

        assert result.cli_version == "2.77.4"
        assert result.fastlane_plugin_version is None
        assert result.gradle_plugin_version is None
        assert result.raw_user_agent == user_agent

    def test_parse_sentry_cli_with_fastlane_plugin(self):
        """Test parsing user agent with sentry-cli and fastlane plugin."""
        user_agent = "sentry-cli/2.77.4 sentry-fastlane-plugin/1.2.3"
        result = parse_user_agent(user_agent)

        assert result.cli_version == "2.77.4"
        assert result.fastlane_plugin_version == "1.2.3"
        assert result.gradle_plugin_version is None
        assert result.raw_user_agent == user_agent

    def test_parse_sentry_cli_with_gradle_plugin(self):
        """Test parsing user agent with sentry-cli and gradle plugin."""
        user_agent = "sentry-cli/2.77.4 sentry-gradle-plugin/4.5.6"
        result = parse_user_agent(user_agent)

        assert result.cli_version == "2.77.4"
        assert result.fastlane_plugin_version is None
        assert result.gradle_plugin_version == "4.5.6"
        assert result.raw_user_agent == user_agent

    def test_parse_empty_user_agent(self):
        """Test parsing empty user agent."""
        user_agent = ""
        result = parse_user_agent(user_agent)

        assert result.cli_version is None
        assert result.fastlane_plugin_version is None
        assert result.gradle_plugin_version is None
        assert result.raw_user_agent == user_agent

    def test_parse_ignores_other_content(self):
        """Test that parsing ignores other content in user agent and only extracts known tools."""
        user_agent = "sentry-cli/2.30.5 my-custom-ci-tool/1.0.0 sentry-fastlane-plugin/1.5.0"
        result = parse_user_agent(user_agent)

        assert result.cli_version == "2.30.5"
        assert result.fastlane_plugin_version == "1.5.0"
        assert result.gradle_plugin_version is None
        assert result.raw_user_agent == user_agent

    def test_parse_version_with_multiple_decimal_places(self):
        """Test parsing versions with multiple decimal places."""
        user_agent = "sentry-cli/2.77.4.1 sentry-fastlane-plugin/1.2.3.4.5"
        result = parse_user_agent(user_agent)

        assert result.cli_version == "2.77.4.1"
        assert result.fastlane_plugin_version == "1.2.3.4.5"
        assert result.gradle_plugin_version is None
        assert result.raw_user_agent == user_agent
