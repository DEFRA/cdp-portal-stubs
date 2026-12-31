import { clearSlackMessages, listSlackMessages } from '~/src/state/slack'

const getSlackMessages = {
  handler: async (request, h) => {
    return h.response(listSlackMessages()).code(200)
  }
}

const resetSlack = {
  handler: async (request, h) => {
    clearSlackMessages()

    return h.response().code(200)
  }
}

export { resetSlack, getSlackMessages }
