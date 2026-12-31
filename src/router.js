import { health } from '~/src/health'
import { adminStub } from '~/src/fakes/admin'
import { awsApiGatewayStub } from '~/src/fakes/aws/api-gateway'
import { githubStub } from '~/src/fakes/github'
import { msGraphStub } from '~/src/fakes/microsoft/graph'
import { oidc } from '~/src/fakes/microsoft/oidc'

const router = {
  plugin: {
    name: 'Router',
    register: async (server) => {
      await server.register([
        health,
        githubStub,
        adminStub,
        oidc,
        msGraphStub,
        awsApiGatewayStub
      ])
    }
  }
}

export { router }
