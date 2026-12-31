let messages = []

export const addSlackMessage = (message) => {
  messages.push(message)
}

export const listSlackMessages = () => {
  return structuredClone(messages)
}

export const clearSlackMessages = () => {
  messages = []
}
