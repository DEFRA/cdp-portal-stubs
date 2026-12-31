import crypto from 'node:crypto'
import { createLogger } from '~/src/helpers/logging/logger'

const logger = createLogger()

const sessions = {}

function newSession(scope, nonce, user, challenge, challengeMethod) {
  const id = crypto.randomUUID()

  sessions[id] = {
    sessionId: id,
    scopes: scope.split(' '),
    nonce,
    user,
    granted: false,
    codeChallenge: challenge,
    codeChallengeMethod: challengeMethod
  }

  logger.info(`Creating a new session ${JSON.stringify(sessions[id])}`)

  return sessions[id]
}

function findSession(id) {
  return sessions[id]
}

function grantSession(id) {
  sessions[id].granted = true
}

function listSessions() {
  return structuredClone(sessions)
}

export { newSession, findSession, grantSession, listSessions }
