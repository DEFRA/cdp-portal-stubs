import { getGitHubTokenController } from '~/src/fakes/aws/api-gateway/github-token'
import { getGrafanaPlaygroundsController } from '~/src/fakes/aws/api-gateway/grafana-playgrounds'
import {
  addSecretKeyValuePairController,
  removeSecretKeyValuePairController
} from '~/src/fakes/aws/api-gateway/secrets'
import { getSlackChannelsController } from '~/src/fakes/aws/api-gateway/slack-channels'

const awsApiGatewayStub = {
  plugin: {
    name: 'awsApiGatewayStub',
    register: async (server) => {
      server.route([
        {
          method: 'POST',
          path: '/{env}/github/token',
          ...getGitHubTokenController
        },
        {
          method: 'GET',
          path: '/grafana/playgrounds/{service}',
          ...getGrafanaPlaygroundsController
        },
        {
          method: 'POST',
          path: '/secrets/add-key-value-pair',
          ...addSecretKeyValuePairController
        },
        {
          method: 'POST',
          path: '/secrets/remove-key-value-pair',
          ...removeSecretKeyValuePairController
        },
        {
          method: 'GET',
          path: '/infra-dev/slack/channels',
          ...getSlackChannelsController
        }
      ])
    }
  }
}

export { awsApiGatewayStub }
