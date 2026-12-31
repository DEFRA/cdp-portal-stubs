import { oidcConfig } from '~/src/fakes/microsoft/oidc/oidc-config'

function defaultClaims(session, ttl, host) {
  const now = Math.floor(Date.now() / 1000)
  return {
    aud: [oidcConfig.clientId], // Audience
    exp: now + ttl, // expires at
    jti: session.sessionId, // session id
    iat: now, // issued at
    iss: host + oidcConfig.issuerBase, // issuer
    nbf: now, // not before
    sub: session.user.id, // subject (i.e. user)
    amr: ['eid', 'urn:be:fedict:iam:fas:Level500'],
    azp: oidcConfig.clientId,
    azpacr: 1, // more azure stuff?
    groups: session.user.teams,
    name: session.user.username,
    preferred_username: session.user.email ?? session.user.preferred_username,
    oid: session.user.id, // should this be user id or a unique one
    upn: session.user.email,
    uti: 'E_C59uEkm0ZORgAi0cAA', // Token identifier claim, unique, per-token identifier that is case-sensitive
    ver: '2.0',
    wids: ['13bd1c72-6f4a-4dcf-985f-18d3b80f208a'],
    scp: 'cdp.user'
  }
}

export { defaultClaims }
