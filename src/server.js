import hapi from '@hapi/hapi'

import { config } from '~/src/config'
import { router } from '~/src/router'
import { requestLogger } from '~/src/helpers/logging/request-logger'
import { failAction } from '~/src/helpers/fail-action'
import { sqsPlugin } from '~/src/helpers/sqs'
import { awsQueueListeners } from '~/src/fakes/aws/queues'
import { sendOnStartupPlugin } from '~/src/events/send-on-startup'
import { initPlatformState } from '~/src/state/init-platform-state'

async function createServer() {
  const server = hapi.server({
    port: config.get('port'),
    routes: {
      validate: {
        options: {
          abortEarly: false
        },
        failAction
      }
    },
    router: {
      stripTrailingSlash: true
    },
    debug: {
      request: ['error', 'uncaught', 'internal']
    }
  })

  initPlatformState()

  await server.register(requestLogger)
  await server.register(router, {})
  await server.register(sqsPlugin)
  await server.register(awsQueueListeners)
  await server.register(sendOnStartupPlugin)

  return server
}

export { createServer }
