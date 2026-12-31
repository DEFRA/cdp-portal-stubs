import { JWKS } from '~/src/fakes/microsoft/oidc/oidc-crypto'

export const jwksController = {
  handler: (request, h) => {
    return h.response(JWKS(request.keys)).code(200)
  }
}
