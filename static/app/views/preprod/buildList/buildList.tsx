import {useCallback, useState} from 'react';

import {Flex} from '@sentry/scraps/layout';

import Feature from 'sentry/components/acl/feature';
import {LinkButton} from 'sentry/components/core/button/linkButton';
import * as Layout from 'sentry/components/layouts/thirds';
import {PreprodBuildsDisplay} from 'sentry/components/preprod/preprodBuildsDisplay';
import {PreprodBuildsTable} from 'sentry/components/preprod/preprodBuildsTable';
import SentryDocumentTitle from 'sentry/components/sentryDocumentTitle';
import {IconSettings} from 'sentry/icons';
import {t} from 'sentry/locale';
import {browserHistory} from 'sentry/utils/browserHistory';
import {useApiQuery, type UseApiQueryResult} from 'sentry/utils/queryClient';
import {decodeScalar} from 'sentry/utils/queryString';
import type RequestError from 'sentry/utils/requestError/requestError';
import useLocationQuery from 'sentry/utils/url/useLocationQuery';
import {useLocation} from 'sentry/utils/useLocation';
import useOrganization from 'sentry/utils/useOrganization';
import {useParams} from 'sentry/utils/useParams';
import {PreprodBuildsSearchBar} from 'sentry/views/preprod/components/buildsSearchBar';
import {usePreprodBuildsAnalytics} from 'sentry/views/preprod/hooks/usePreprodBuildsAnalytics';
import type {BuildDetailsApiResponse} from 'sentry/views/preprod/types/buildDetailsTypes';

export default function BuildList() {
  const organization = useOrganization();
  const params = useParams<{projectId: string}>();
  const projectId = params.projectId;
  const location = useLocation();

  const {query: urlSearchQuery, cursor} = useLocationQuery({
    fields: {
      query: decodeScalar,
      cursor: decodeScalar,
    },
  });

  const [localSearchQuery, setLocalSearchQuery] = useState(urlSearchQuery || '');

  const handleSearch = useCallback(
    (query: string) => {
      setLocalSearchQuery(query);
      browserHistory.push({
        ...location,
        query: {
          ...location.query,
          query: query.trim() || undefined,
          cursor: undefined,
        },
      });
    },
    [location]
  );

  const queryParams: Record<string, any> = {
    per_page: 25,
  };

  if (cursor) {
    queryParams.cursor = cursor;
  }

  if (urlSearchQuery?.trim()) {
    queryParams.query = urlSearchQuery.trim();
  }

  if (projectId) {
    queryParams.project = projectId;
  }

  const buildsQuery: UseApiQueryResult<BuildDetailsApiResponse[], RequestError> =
    useApiQuery<BuildDetailsApiResponse[]>(
      [`/organizations/${organization.slug}/builds/`, {query: queryParams}],
      {
        staleTime: 0,
        enabled: !!projectId,
      }
    );

  const {data: buildsData, isLoading, error, getResponseHeader} = buildsQuery;

  const builds = buildsData ?? [];
  const pageLinks = getResponseHeader?.('Link') || null;
  const hasSearchQuery = !!urlSearchQuery?.trim();

  usePreprodBuildsAnalytics({
    builds,
    cursor,
    display: PreprodBuildsDisplay.SIZE,
    enabled: !!projectId,
    error: !!error,
    isLoading,
    pageSource: 'preprod_builds_list',
    projectCount: 1,
    searchQuery: urlSearchQuery,
  });

  return (
    <SentryDocumentTitle title="Build list">
      <Layout.Page>
        <Layout.Header>
          <Layout.Title>Builds</Layout.Title>
          <Layout.HeaderActions>
            <Feature features="organizations:preprod-issues">
              <LinkButton
                size="sm"
                icon={<IconSettings />}
                aria-label={t('Settings')}
                to={`/settings/${organization.slug}/projects/${projectId}/preprod/`}
              />
            </Feature>
          </Layout.HeaderActions>
        </Layout.Header>

        <Layout.Body>
          <Layout.Main width="full">
            <Flex direction="column" gap="md">
              <Flex
                align={{xs: 'stretch', sm: 'center'}}
                direction={{xs: 'column', sm: 'row'}}
                gap="md"
                wrap="wrap"
              >
                <PreprodBuildsSearchBar
                  onSearch={handleSearch}
                  query={localSearchQuery}
                  disabled={isLoading}
                />
              </Flex>
              <PreprodBuildsTable
                builds={builds}
                isLoading={isLoading}
                error={!!error}
                pageLinks={pageLinks}
                organizationSlug={organization.slug}
                hasSearchQuery={hasSearchQuery}
              />
            </Flex>
          </Layout.Main>
        </Layout.Body>
      </Layout.Page>
    </SentryDocumentTitle>
  );
}
