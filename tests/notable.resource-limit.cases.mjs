import assert from "node:assert/strict"
import notable from "../source/plugins/notable/index.mjs"

const failures = [
  Object.assign(new Error("Bad Gateway"), {status: 502}),
  Object.assign(new Error("Gateway Timeout"), {status: 504}),
  Object.assign(new Error("Resource limits for this query exceeded."), {errors: [{type: "RESOURCE_LIMITS_EXCEEDED"}]}),
]
const ranges = []
const result = await notable({
  login: "metrics-test",
  q: {notable: true},
  imports: {
    metadata: {
      plugins: {
        notable: {
          enabled: () => true,
          inputs: () => ({filter: "", skipped: [], repositories: false, types: ["commit"], from: "all", indepth: false, self: false}),
        },
      },
    },
    filters: {repo: () => true, github: () => true},
    format: {error: error => ({error: {message: error.message, instance: error}})},
    imgb64: async url => url,
  },
  rest: {},
  graphql: async query => {
    const [, from, to] = query.range.match(/from: "(.*?)", to: "(.*?)"/)
    ranges.push([Date.parse(from), Date.parse(to)])
    assert.match(query.contributions, /commitContributionsByRepository/)
    if (failures.length)
      throw failures.shift()
    return {
      user: {
        contributionsCollection: {
          commitContributionsByRepository: [{
            repository: {
              isInOrganization: true,
              owner: {login: "example", avatarUrl: "https://example.com/avatar.png"},
              nameWithOwner: "example/project",
              stargazers: {totalCount: 100},
              watchers: {totalCount: 10},
              forks: {totalCount: 5},
              issues: {totalCount: 20},
              pullRequests: {totalCount: 15},
            },
            contributions: {totalCount: 3},
          }],
        },
      },
    }
  },
  data: {
    shared: {"repositories.skipped": []},
    user: {createdAt: new Date(Date.now() - 200 * 24 * 60 * 60 * 1000).toISOString()},
  },
  account: "user",
  queries: {
    notable: {
      contributions: options => options,
    },
  },
}, {enabled: true})

const [first, half, quarter, left, right, nextQuarter, nextHalf, last] = ranges
const week = 7 * 24 * 60 * 60 * 1000
assert.equal(first[1] - first[0] + 1, 24 * week)
assert.equal(half[1] - half[0] + 1, 12 * week)
assert.equal(quarter[1] - quarter[0] + 1, 6 * week)
assert.equal(left[0], first[0])
assert.equal(left[1] + 1, right[0])
assert.equal(right[1] + 1, nextQuarter[0])
assert.equal(nextQuarter[1] + 1, nextHalf[0])
assert.equal(nextHalf[1] + 1, last[0])
assert.equal(result.contributions.length, 1)
assert.equal(result.contributions[0].handle, "example/project")
