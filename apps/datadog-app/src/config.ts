/** The change under review. */
export const PULL_REQUEST = {
    owner: 'aexion-dev',
    repo: 'first-response',
    pull_number: 1,
};

/**
 * Datadog connection to a GitHub App that can only read this repository's pull requests.
 * This is an identifier, not a secret. Datadog holds the credentials.
 */
export const GITHUB_CONNECTION_ID = '89fd3352-11f3-4664-8496-0fc33e83e926';

/** The team of the engineer using First Response, as written in the Software Catalog. */
export const MY_TEAM = 'experience-engineering';
