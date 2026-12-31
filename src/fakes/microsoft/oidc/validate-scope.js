import { oidcConfig } from '~/src/fakes/microsoft/oidc/oidc-config'

const validateScope = (scope) => {
  const scopes = scope.split(' ')

  return scopes
    .filter((s) => s !== '')
    .filter((s) => !oidcConfig.scopesSupported.includes(s))
}

export { validateScope }
