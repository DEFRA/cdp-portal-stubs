import { getContentController } from '~/src/api/github/controllers/get-content'
import { getRepoController } from '~/src/api/github/controllers/get-repo'
import { getRefsController } from '~/src/api/github/controllers/commits'
import { graphqlController } from '~/src/api/github/controllers/graphql'
import { dispatchWorkflow } from '~/src/api/github/controllers/dispatch-workflow'
import { accessTokenController } from '~/src/api/github/controllers/access-token'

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
