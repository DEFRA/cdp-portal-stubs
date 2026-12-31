import hapi from '@hapi/hapi'

import { config } from '~/src/config'
import { router } from '~/src/api/router'
import { requestLogger } from '~/src/helpers/logging/request-logger'
import { failAction } from '~/src/helpers/fail-action'
import { sqsPlugin } from '~/src/helpers/sqs'
import { deploymentEventsPlugin } from '~/src/api/ecs/deployment-events-plugin'
import { workflowsPlugin } from '~/src/api/workflows/workflows'
import { initPlatformState } from '~/src/config/init-platform-state'
import { monolambdaPlugin } from '~/src/api/lambda/monolambda/monolambda-listener'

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
  await server.register(deploymentEventsPlugin)
  await server.register(monolambdaPlugin)
  await server.register(workflowsPlugin)

  return server
}

export { createServer }
