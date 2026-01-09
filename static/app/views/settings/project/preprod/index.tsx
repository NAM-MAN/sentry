import {Fragment} from 'react';

import Feature from 'sentry/components/acl/feature';
import {ButtonBar} from 'sentry/components/core/button/buttonBar';
import {Stack} from 'sentry/components/core/layout';
import FeedbackButton from 'sentry/components/feedbackButton/feedbackButton';
import SentryDocumentTitle from 'sentry/components/sentryDocumentTitle';
import {t} from 'sentry/locale';
import SettingsPageHeader from 'sentry/views/settings/components/settingsPageHeader';
import TextBlock from 'sentry/views/settings/components/text/textBlock';

import {FeatureFilter} from './featureFilter';
import {StatusCheckRules} from './statusCheckRules';

const SIZE_ENABLED_QUERY_KEY = 'sentry:preprod_size_enabled_query';
const DISTRIBUTION_ENABLED_QUERY_KEY = 'sentry:preprod_distribution_enabled_query';

export default function PreprodSettings() {
  return (
    <Fragment>
      <Feature features="organizations:preprod-issues" renderDisabled>
        <SentryDocumentTitle title={t('Preprod')} />
        <SettingsPageHeader
          title={t('Preprod')}
          action={
            <ButtonBar gap="lg">
              <FeedbackButton />
            </ButtonBar>
          }
        />
        <TextBlock>
          {t(
            'Configure status checks and thresholds for your mobile build size analysis.'
          )}
        </TextBlock>
        <Stack gap="lg">
          <StatusCheckRules />
          <FeatureFilter
            settingsKey={SIZE_ENABLED_QUERY_KEY}
            title={t('Size Analysis')}
            successMessage={t('Size filter updated')}
          />
          <FeatureFilter
            settingsKey={DISTRIBUTION_ENABLED_QUERY_KEY}
            title={t('Build Distribution')}
            successMessage={t('Distribution filter updated')}
          />
        </Stack>
      </Feature>
    </Fragment>
  );
}
