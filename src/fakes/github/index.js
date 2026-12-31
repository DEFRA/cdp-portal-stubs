import { getContentController } from '~/src/fakes/github/get-content'
import { getRepoController } from '~/src/fakes/github/get-repo'
import { getRefsController } from '~/src/fakes/github/commits'
import { graphqlController } from '~/src/fakes/github/graphql'
import { dispatchWorkflow } from '~/src/fakes/github/dispatch-workflow'
import { accessTokenController } from '~/src/fakes/github/access-token'

const githubStub = {
  plugin: {
    name: 'githubStub',
    register: async (server) => {
      server.route([
        {
          method: 'GET',
          path: '/repos/{org}/{repo}/contents/{path}',
          ...getContentController
        },
        {
          method: 'GET',
          path: '/repos/{org}/{repo}',
          ...getRepoController
        },
        {
          method: 'POST',
          path: '/graphql',
          ...graphqlController
        },
        {
          method: 'GET',
          path: '/repos/{org}/{repo}/git/ref/{path}',
          ...getRefsController
        },
        {
          method: 'POST',
          path: '/repos/{org}/{repo}/actions/workflows/{workflow}/dispatches',
          ...dispatchWorkflow
        },
        {
          method: 'POST',
          path: '/app/installations/{appInstallationId}/access_tokens',
          ...accessTokenController
        }
      ])
    }
  }
}

export { githubStub }
