import { sendAppConfig } from '~/src/events/app-config'
import { config } from '~/src/config'
import { sendAllImagePushes } from '~/src/events/image-push'
import { sendPlatformStatePayloadForAllEnvs } from '~/src/events/platform-state'

/**
 * Simulates updates from github. Can also be triggered via the /_admin/trigger/{workflow} api
 * @type {{plugin: {name: string, version: string, register: ((function(*): Promise<void>)|*)}}}
 */
export const sendOnStartupPlugin = {
  plugin: {
    name: 'sendOnStartup',
    version: '1.0.0',
    register: async function (server) {
      if (config.get('sendGitHubWorkflowsOnStartup')) {
        server.ext({
          type: 'onPostStart',
          method: async function (server) {
            return Promise.allSettled([
              sendPlatformStatePayloadForAllEnvs(server.sqs),
              sendAllImagePushes(server.sqs),
              sendAppConfig(server.sqs)
            ])
          }
        })
      }
    }
  }
}
