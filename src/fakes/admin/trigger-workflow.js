import { sendAppConfig } from '~/src/events/app-config'
import { sendPlatformStatePayloadForAllEnvs } from '~/src/events/platform-state'
import { sendTeams } from '~/src/events/teams'

export const triggerWorkflow = {
  handler: async (request, h) => {
    const workflow = request.params.workflow
    request.logger.info(`triggering ${workflow}`)

    switch (workflow) {
      case 'platform-state':
        await sendPlatformStatePayloadForAllEnvs(request.sqs)
        break
      case 'cdp-app-config':
        await sendAppConfig(request.sqs)
        break
      case 'teams':
        await sendTeams(request.sqs)
        break
      default:
        request.logger.warn(`unsupported workflow: ${workflow}`)
    }

    return h.response('Done')
  }
}
