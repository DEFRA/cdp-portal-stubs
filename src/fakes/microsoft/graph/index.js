import { msgraphUsers } from '~/src/fakes/microsoft/graph/msgraph-users'
import { msgraphUser } from '~/src/fakes/microsoft/graph/msgraph-user'

const msGraphStub = {
  plugin: {
    name: 'msGraphStub',
    register: async (server) => {
      server.route([
        {
          method: 'GET',
          path: '/msgraph/v1.0/users',
          ...msgraphUsers
        },
        {
          method: 'GET',
          path: '/msgraph/v1.0/users/{id}',
          ...msgraphUser
        }
      ])
    }
  }
}

export { msGraphStub }
