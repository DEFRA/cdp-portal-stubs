import { getGitHubTokenController } from '~/src/api/lambda/monolambda/api/github-token'

export const monoLambdaApiGatewayStub = {
  plugin: {
    name: 'monoLambdaApiGatewayStub',
    register: async (server) => {
      server.route([
        {
          method: 'POST',
          path: '/{env}/github/token',
          ...getGitHubTokenController
        }
      ])
    }
  }
}
