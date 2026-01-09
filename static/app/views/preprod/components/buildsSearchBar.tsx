import {Fragment, useCallback, useMemo} from 'react';
import type {Query} from 'history';

import type {Client} from 'sentry/api';
import {CompactSelect, type SelectOption} from 'sentry/components/core/compactSelect';
import {Container} from 'sentry/components/core/layout';
import {PreprodBuildsDisplay} from 'sentry/components/preprod/preprodBuildsDisplay';
import {
  SearchQueryBuilder,
  type GetTagValues,
} from 'sentry/components/searchQueryBuilder';
import {t} from 'sentry/locale';
import type {TagCollection, TagValue} from 'sentry/types/group';
import type {Organization} from 'sentry/types/organization';
import {FieldKind, FieldValueType, type FieldDefinition} from 'sentry/utils/fields';
import useApi from 'sentry/utils/useApi';
import useOrganization from 'sentry/utils/useOrganization';

const displaySelectOptions: Array<SelectOption<PreprodBuildsDisplay>> = [
  {value: PreprodBuildsDisplay.SIZE, label: t('Size')},
  {value: PreprodBuildsDisplay.DISTRIBUTION, label: t('Distribution')},
];

type DisplayOptionsProps = {
  onSelect: (display: PreprodBuildsDisplay) => void;
  selected: PreprodBuildsDisplay;
};

type Props = {
  disabled?: boolean;
  displayOptions?: DisplayOptionsProps;
  fields?: BuildFields[];
  onChange?: (query: string) => void;
  onSearch?: (query: string) => void;
  query?: string;
};

export enum BuildFields {
  APP_ID = 'app_id',
  APP_NAME = 'app_name',
  BUNDLE_ID = 'bundle_id',
  PACKAGE_NAME = 'package_name',
  DOWNLOAD_COUNT = 'download_count',
  BUILD_VERSION = 'build_version',
  BUILD_NUMBER = 'build_number',
  DOWNLOAD_SIZE = 'download_size',
  INSTALL_SIZE = 'install_size',
  BUILD_CONFIGURATION = 'build_configuration',
  BRANCH = 'branch',
  PLATFORM = 'platform',
  REPO = 'repo',
  PR_NUMBER = 'pr_number',
  SHA = 'sha',
  BASE_SHA = 'base_sha',
  INSTALLABLE = 'installable',
  IS = 'is',
  HAS = 'has',
}

const ALL_BUILD_FIELDS = [
  BuildFields.APP_ID,
  BuildFields.APP_NAME,
  BuildFields.BUNDLE_ID,
  BuildFields.PACKAGE_NAME,
  BuildFields.DOWNLOAD_COUNT,
  BuildFields.BUILD_VERSION,
  BuildFields.BUILD_NUMBER,
  BuildFields.DOWNLOAD_SIZE,
  BuildFields.INSTALL_SIZE,
  BuildFields.BUILD_CONFIGURATION,
  BuildFields.BRANCH,
  BuildFields.PLATFORM,
  BuildFields.REPO,
  BuildFields.PR_NUMBER,
  BuildFields.SHA,
  BuildFields.BASE_SHA,
  BuildFields.INSTALLABLE,
  BuildFields.IS,
  BuildFields.HAS,
];

export const AVAILABLE_BEFORE_PROCESSING_BUILD_FIELDS = [
  BuildFields.APP_ID,
  BuildFields.APP_NAME,
  BuildFields.BUNDLE_ID,
  BuildFields.PACKAGE_NAME,
  BuildFields.BUILD_VERSION,
  BuildFields.BUILD_NUMBER,
  BuildFields.BUILD_CONFIGURATION,
  BuildFields.BRANCH,
  BuildFields.PLATFORM,
  BuildFields.REPO,
  BuildFields.PR_NUMBER,
  BuildFields.SHA,
  BuildFields.BASE_SHA,
  BuildFields.IS,
  BuildFields.HAS,
];

const BUILD_FIELD_DEFINITIONS: Record<BuildFields, FieldDefinition> = {
  [BuildFields.APP_ID]: {
    desc: t('Unique identifier for this app (aka bundle_id, package_name)'),
    kind: FieldKind.FIELD,
    valueType: FieldValueType.STRING,
  },
  [BuildFields.BUNDLE_ID]: {
    desc: t('App bundle id (com.example.Foo)'),
    kind: FieldKind.FIELD,
    valueType: FieldValueType.STRING,
  },
  [BuildFields.APP_NAME]: {
    desc: t('Name of the app'),
    kind: FieldKind.FIELD,
    valueType: FieldValueType.STRING,
  },
  [BuildFields.PACKAGE_NAME]: {
    desc: t('App package name (com.example.foo)'),
    kind: FieldKind.FIELD,
    valueType: FieldValueType.STRING,
  },
  [BuildFields.DOWNLOAD_COUNT]: {
    desc: t('Number of times this app has been downloaded via Build Distribution'),
    kind: FieldKind.FIELD,
    valueType: FieldValueType.INTEGER,
  },
  [BuildFields.BUILD_VERSION]: {
    desc: t('Build version'),
    kind: FieldKind.FIELD,
    valueType: FieldValueType.STRING,
  },
  [BuildFields.BUILD_NUMBER]: {
    desc: t('Build number'),
    kind: FieldKind.FIELD,
    valueType: FieldValueType.INTEGER,
  },
  [BuildFields.DOWNLOAD_SIZE]: {
    desc: t('Download size of the app'),
    kind: FieldKind.FIELD,
    valueType: FieldValueType.SIZE,
  },
  [BuildFields.INSTALL_SIZE]: {
    desc: t('Install size of the app'),
    kind: FieldKind.FIELD,
    valueType: FieldValueType.SIZE,
  },
  [BuildFields.BUILD_CONFIGURATION]: {
    desc: t('Build configuration (e.g. Debug, Release)'),
    kind: FieldKind.FIELD,
    valueType: FieldValueType.STRING,
  },
  [BuildFields.BRANCH]: {
    desc: t('Git branch name'),
    kind: FieldKind.FIELD,
    valueType: FieldValueType.STRING,
  },
  [BuildFields.PLATFORM]: {
    desc: t('Platform (ios, android)'),
    kind: FieldKind.FIELD,
    valueType: FieldValueType.STRING,
  },
  [BuildFields.REPO]: {
    desc: t('Git repository name'),
    kind: FieldKind.FIELD,
    valueType: FieldValueType.STRING,
  },
  [BuildFields.PR_NUMBER]: {
    desc: t('Pull request number'),
    kind: FieldKind.FIELD,
    valueType: FieldValueType.INTEGER,
  },
  [BuildFields.SHA]: {
    desc: t('Git commit SHA'),
    kind: FieldKind.FIELD,
    valueType: FieldValueType.STRING,
  },
  [BuildFields.BASE_SHA]: {
    desc: t('Base git commit SHA'),
    kind: FieldKind.FIELD,
    valueType: FieldValueType.STRING,
  },
  [BuildFields.INSTALLABLE]: {
    desc: t('Whether the build is installable'),
    kind: FieldKind.FIELD,
    valueType: FieldValueType.BOOLEAN,
  },
  [BuildFields.HAS]: {
    desc: t('Determines if field exists for this build'),
    kind: FieldKind.FIELD,
    valueType: FieldValueType.STRING,
    allowWildcard: false,
  },
  [BuildFields.IS]: {
    desc: t('The properties of a build (i.e. installable)'),
    kind: FieldKind.FIELD,
    valueType: FieldValueType.STRING,
    allowWildcard: false,
  },
};

function fieldDefinitionGetter(key: string): FieldDefinition | null {
  return BUILD_FIELD_DEFINITIONS[key as BuildFields] ?? null;
}

function getFilterKeys(fields: BuildFields[]): TagCollection {
  return Object.fromEntries(
    fields.map(key => [
      key,
      {
        key,
        name: key,
        kind: FieldKind.FIELD,
      },
    ])
  );
}

export function PreprodBuildsSearchBar({
  onChange,
  onSearch,
  query,
  disabled,
  displayOptions,
  fields,
}: Props) {
  const organization = useOrganization();
  const api = useApi();

  const ourFields = fields ?? ALL_BUILD_FIELDS;

  const filterKeys = useMemo(() => getFilterKeys(ourFields), [ourFields]);

  const getTagValues = useCallback<GetTagValues>(
    (tag, search) => {
      return fetchBuildTagValues({
        api,
        organization,
        tagKey: tag.key,
        search,
      });
    },
    [api, organization]
  );

  return (
    <Fragment>
      <Container flex="1">
        <SearchQueryBuilder
          searchSource="builds"
          disallowFreeText
          initialQuery={query ?? ''}
          onSearch={onSearch}
          onChange={onChange}
          placeholder={t('Search by build, SHA, branch name, or pull request')}
          filterKeys={filterKeys}
          fieldDefinitionGetter={fieldDefinitionGetter}
          getTagValues={getTagValues}
          disabled={disabled}
        />
      </Container>
      {displayOptions && (
        <Container maxWidth="200px">
          <CompactSelect
            options={displaySelectOptions}
            value={displayOptions.selected}
            onChange={option => displayOptions.onSelect(option.value)}
            triggerProps={{prefix: t('Display'), style: {width: '100%', zIndex: 1}}}
          />
        </Container>
      )}
    </Fragment>
  );
}

interface FetchBuildTagValuesArgs {
  api: Client;
  organization: Organization;
  tagKey: string;
  projectIds?: string[];
  search?: string;
}

async function fetchBuildTagValues(args: FetchBuildTagValuesArgs): Promise<string[]> {
  const {organization, api, tagKey} = args;

  const url = `/organizations/${organization.slug}/build-tags/${tagKey}/values/`;
  const query: Query = {};

  const results = (await api.requestPromise(url, {
    method: 'GET',
    query,
  })) as TagValue[];

  return results.map(({value}) => value);
}
