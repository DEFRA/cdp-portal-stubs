import { commitDeploymentFile } from '~/src/fakes/github/commit-deployment-file'
import { listGithubTeams, listGithubUsers } from '~/src/state/fixed-people'
import { findRepo, listRepos } from '~/src/state/github'
import {
  filterReposBySearchQuery,
  mapGithubRepo
} from '~/src/fakes/github/map-github-repo'

export const resolvers = {
  GitObjectID: {
    __parseValue(value) {
      return value
    },
    __serialize(value) {
      return value
    },
    __parseLiteral(ast) {
      return ast.value
    }
  },
  Base64String: {
    __parseValue(value) {
      return value
    },
    __serialize(value) {
      return value
    },
    __parseLiteral(ast) {
      return ast.value
    }
  },

  SearchResultItem: {
    __resolveType() {
      return 'Repository'
    }
  },

  Mutation: {
    createCommitOnBranch: (_, args, { sqs }) => {
      const { input } = args
      if (
        input?.branch?.repositoryNameWithOwner === 'DEFRA/cdp-app-deployments'
      ) {
        commitDeploymentFile(sqs, input).then()
      }

      return {
        clientMutationId: input.clientMutationId || null
      }
    }
  },

  Query: {
    user: (_, { login }) => ({ login }),
    organization: (_, { login }) => ({ login }),

    repository: (_, { name }) => {
      const repo = findRepo(name)
      return repo && mapGithubRepo(repo)
    },

    search: (_, { query, type }) => {
      if (type !== 'REPOSITORY') {
        return {
          pageInfo: { hasNextPage: false, endCursor: null },
          nodes: []
        }
      }

      const repos = filterReposBySearchQuery(listRepos(), query).map(
        mapGithubRepo
      )

      return {
        pageInfo: { hasNextPage: false, endCursor: null },
        nodes: repos
      }
    }
  },

  User: {
    login: (user) => {
      const foundUser = listGithubUsers().find((u) => u.login === user.login)
      if (!foundUser) {
        throw new Error(
          `Could not resolve to a User with the login of '${user.login}'`
        )
      }
      return user.login
    },
    organization: (user, { login }) => {
      if (login.toUpperCase() !== 'DEFRA') {
        return null
      }
      return { login }
    }
  },

  Organization: {
    login: (org) => org.login,
    teams: (_, { first, after }) => ({
      nodes: listGithubTeams(),
      pageInfo: { hasNextPage: false, endCursor: null }
    }),
    membersWithRole: ({ first = 100, after }) => ({
      pageInfo: { hasNextPage: false, endCursor: null },
      nodes: listGithubUsers()
    })
  }
}
