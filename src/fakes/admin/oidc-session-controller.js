import { listSessions } from '~/src/state/sessions'

export const oidcSessionController = {
  handler: async (request, h) => {
    return h.response(listSessions()).code(200)
  }
}
