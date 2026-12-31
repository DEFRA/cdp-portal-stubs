import { clearSlackMessages, listSlackMessages } from '~/src/state/slack'

export const getSlackMessages = {
  handler: async (request, h) => {
    return h.response(listSlackMessages()).code(200)
  }
}

export const resetSlack = {
  handler: async (request, h) => {
    clearSlackMessages()

    return h.response().code(200)
  }
}
