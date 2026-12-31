import { sendPlatformStatePayloadForAllEnvs } from '~/src/events/platform-state'

export const monoLambdaPlatformState = {
  handler: async (request, h) => {
    await sendPlatformStatePayloadForAllEnvs(request.sqs)
    return h.response('triggered state').code(200)
  }
}
