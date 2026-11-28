/**Mocked data */
export default function({faker}) {
  console.debug("metrics/compute/mocks > mocking graphql api result > notable/contributions")
  const login = faker.internet.userName()
  const repository = {
    isInOrganization: true,
    owner: {login, avatarUrl: null},
    nameWithOwner: `${login}/${faker.lorem.slug()}`,
    stargazers: {totalCount: faker.number.int(1000)},
    watchers: {totalCount: faker.number.int(1000)},
    forks: {totalCount: faker.number.int(1000)},
    issues: {totalCount: faker.number.int(1000)},
    pullRequests: {totalCount: faker.number.int(1000)},
  }
  return {
    user: {
      contributionsCollection: {
        commitContributionsByRepository: [{repository}],
        issueContributionsByRepository: [{repository}],
        pullRequestContributionsByRepository: [{repository}],
      },
    },
  }
}
