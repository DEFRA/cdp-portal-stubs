import { oidcBasePath } from '~/src/fakes/microsoft/oidc/oidc-config'
import { openIdConfigurationController } from '~/src/fakes/microsoft/oidc/well-known-openid-configuration'
import { jwksController } from '~/src/fakes/microsoft/oidc/well-known-jwks'
import { authorizeController } from '~/src/fakes/microsoft/oidc/authorize-controller'
import { tokenController } from '~/src/fakes/microsoft/oidc/token-controller'
import {
  generateRandomKeypair,
  loadKeyPair
} from '~/src/fakes/microsoft/oidc/oidc-crypto'
import { userInfoController } from '~/src/fakes/microsoft/oidc/user-info-controller'
import { config } from '~/src/config'
import { logoutController } from '~/src/fakes/microsoft/oidc/logout-controller'

const oidc = {
  plugin: {
    name: 'oidc',
    register: async (server) => {
      const cfgPubKey = config.get('oidcPublicKeyBase64')
      const cfgPrivKey = config.get('oidcPrivateKeyBase64')

      let keys
      if (cfgPubKey && cfgPrivKey) {
        server.logger.info('loading keys from config')
        keys = loadKeyPair(
          Buffer.from(cfgPubKey, 'base64'),
          Buffer.from(cfgPrivKey, 'base64')
        )
      } else {
        server.logger.info('generating random keys')
        keys = generateRandomKeypair()
      }
      server.decorate('server', 'keys', keys)
      server.decorate('request', 'keys', keys)

      server.route([
        {
          method: 'GET',
          path: `${oidcBasePath}/.well-known/openid-configuration`,
          ...openIdConfigurationController
        },
        {
          method: 'GET',
          path: `${oidcBasePath}/.well-known/jwks.json`,
          ...jwksController
        },
        {
          method: 'GET',
          path: `${oidcBasePath}/authorize`,
          ...authorizeController
        },
        {
          method: 'POST',
          path: `${oidcBasePath}/token`,
          ...tokenController
        },
        {
          method: 'GET',
          path: `${oidcBasePath}/user-info`,
          ...userInfoController
        },
        {
          method: 'GET',
          path: `${oidcBasePath}/logout`,
          ...logoutController
        }
      ])
    }
  }
}

export { oidc }
