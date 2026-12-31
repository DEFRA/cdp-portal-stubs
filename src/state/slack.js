let messages = []

function addSlackMessage(message) {
  messages.push(message)
}

function listSlackMessages() {
  return structuredClone(messages)
}

function clearSlackMessages() {
  messages = []
}

export { addSlackMessage, listSlackMessages, clearSlackMessages }
