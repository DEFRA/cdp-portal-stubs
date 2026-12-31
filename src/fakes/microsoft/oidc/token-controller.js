import { oidcConfig } from '~/src/fakes/microsoft/oidc/oidc-config'
import jsonwebtoken from 'jsonwebtoken'
import { findSession, grantSession } from '~/src/state/sessions'
import {
  generateIDToken,
  generateRefreshToken,
  generateToken
} from '~/src/fakes/microsoft/oidc/oidc-crypto'
import { validateCodeChallenge } from '~/src/fakes/microsoft/oidc/validate-code-challenge'

const tokenController = {
  handler: (request, h) => {
    const logger = request.logger

    logger.info(JSON.stringify(request.payload))
    const clientId = request.payload.client_id
    const clientSecret = request.payload.client_secret
    const clientAssertionType = request.payload.client_assertion_type
    const grantType = request.payload.grant_type
    const code = request.payload.code
    const refreshToken = request.payload.refresh_token
    const codeVerifier = request.payload.code_verifier
    const host = `http://${request.info.host}`

    // validate client id
    if (clientId !== oidcConfig.clientId) {
      logger.error(`Invalid client id ${clientId}`)
      return h.response(`Invalid client id ${clientId}`).code(401)
    }

    // Federated credentials send client assertions instead of client secrets
    if (
      clientAssertionType ===
      'urn:ietf:params:oauth:client-assertion-type:jwt-bearer'
    ) {
      logger.info('Federated credential login')
      // TODO: if we want to handle the invalid token flows we would need to actually check the value here
    } else {
      if (clientSecret !== oidcConfig.clientSecret) {
        logger.info('Legacy OIDC login')
        logger.error(`Invalid client secret`)
        return h.response(`Invalid client secret`).code(401)
      }
    }

    // get the session depending on the grant type
    let result = null

    if (grantType === 'authorization_code') {
      logger.info('handling authorization code')
      result = getSessionForAuthorizationCode(code)
      const { valid, err } = validateCodeChallenge(result.session, codeVerifier)
      if (!valid) {
        logger.error(err)
        return h.response(err).code(401)
      }
    } else if (grantType === 'refresh_token') {
      logger.info('handling refresh token code')
      result = getSessionForRefreshToken(refreshToken)
    } else {
      return h.response(`invalid grant type ${grantType}`).code(400)
    }

    const { session, valid } = result

    if (!valid) {
      logger.error('session was missing or invalid')
      return h
        .response(`invalid code/token for grant type ${grantType}`)
        .code(400)
    }

    // build the token response

    const tokenResponse = {
      token_type: 'bearer',
      expires_in: oidcConfig.ttl
    }

    // copy over the refresh token if its not there
    // unsure if we still need the !== string 'null' check anymore
    if (refreshToken && refreshToken !== 'null') {
      logger.info(`refresh token ${refreshToken}`)
      tokenResponse.refresh_token = refreshToken
    }

    tokenResponse.access_token = generateToken(request.keys, session, host)

    if (session.scopes.includes('openid')) {
      tokenResponse.id_token = generateIDToken(request.keys, session, host)
    }
    if (session.scopes.includes('offline_access')) {
      logger.info('generating a refresh token')
      tokenResponse.refresh_token = generateRefreshToken(
        request.keys,
        session,
        host
      )
    }

    logger.info(tokenResponse)

    return h
      .response(tokenResponse)
      .header('Cache-Control', 'no-cache, no-store, must-revalidate')
      .code(200)
  }
}

function getSessionForAuthorizationCode(code) {
  const session = findSession(code)
  if (!session || session.granted) {
    return { session: null, valid: false }
  }
  grantSession(code)
  return {
    session,
    valid: true
  }
}

function getSessionForRefreshToken(refreshToken) {
  const session = findSession(jsonwebtoken.decode(refreshToken)?.jti)
  return {
    session,
    valid: session !== undefined
  }
}

export { tokenController }
