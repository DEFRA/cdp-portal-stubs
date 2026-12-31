import { oidcConfig } from '~/src/fakes/microsoft/oidc/oidc-config'
import { validateScope } from '~/src/fakes/microsoft/oidc/validate-scope'
import { listLoginUsers } from '~/src/state/fixed-people'
import { newSession } from '~/src/state/sessions'
import { renderLoginPage } from '~/src/fakes/microsoft/oidc/render-login-page'
import { config } from '~/src/config'

const authorizeController = {
  handler: (request, h) => {
    // a bit of a hack, but basically if the user param hasn't been set
    // show a 'login' page where they can select which fake user they want

    let loginUser = 'admin'
    if (config.get('oidcShowLogin')) {
      if (request.query.user === undefined) {
        return renderLoginPage(request.url, h)
      }
      loginUser = request.query.user
    }

    // TODO check these are all set, use joi or something
    const clientId = request.query.client_id
    const responseType = request.query.response_type
    const redirectUri = request.query.redirect_uri
    const scope = request.query.scope
    const codeChallengeMethod = request.query.code_challenge_method

    // validate request
    const unsupportedScopes = validateScope(scope)
    if (unsupportedScopes.length > 0) {
      return h
        .response(`Unsupported scopes ${unsupportedScopes.join(',')}`)
        .code(400)
    }

    if (clientId !== oidcConfig.clientId) {
      return h.response(`Invalid client id ${clientId}`).code(401)
    }

    if (!oidcConfig.responseTypesSupported.includes(responseType)) {
      return h.response(`Unsupported response type ${responseType}`).code(400)
    }

    if (
      codeChallengeMethod &&
      !oidcConfig.codeChallengeMethodsSupported.includes(codeChallengeMethod)
    ) {
      return h
        .response(`Unsupported code_challenge_method  ${codeChallengeMethod}`)
        .code(400)
    }

    const user = listLoginUsers()[loginUser]
    if (user === undefined) {
      request.logger.error(`Invalid user selected ${request.query.user}`)
      return h.response(`Invalid user selection!`).code(400)
    }

    // create session
    const session = newSession(
      scope,
      request.query.nonce,
      user,
      request.query.code_challenge,
      request.query.code_challenge_method
    )

    if (request.query.response_mode === 'form_post') {
      return h
        .response(
          `
   <form id="f" method="post" action="${redirectUri}">
      <input type="hidden" name="code" value="${session.sessionId}">
      <input type="hidden" name="state" value="${request.query.state ?? ''}">
    </form>
    <script>document.getElementById('f').submit()</script>
  `
        )
        .type('text/html')
    }

    const location = new URL(redirectUri)
    location.searchParams.append('code', session.sessionId)
    if (request.query.state) {
      location.searchParams.append('state', request.query.state)
    }

    return h.redirect(location.toString())
  }
}

export { authorizeController }
