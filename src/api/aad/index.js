import { msgraphUsers } from '~/src/api/aad/controllers/msgraph-users'
import { msgraphUser } from '~/src/api/aad/controllers/msgraph-user'

const aadStub = {
  plugin: {
    name: 'aadStub',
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

export { aadStub }
