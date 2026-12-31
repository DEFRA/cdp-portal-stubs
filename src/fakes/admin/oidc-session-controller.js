import { listSessions } from '~/src/state/sessions'

const oidcSessionController = {
  handler: async (request, h) => {
    return h.response(listSessions()).code(200)
  }
}

export { oidcSessionController }
