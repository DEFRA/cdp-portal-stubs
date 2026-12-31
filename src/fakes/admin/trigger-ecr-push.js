// Simulates a new image being pushed to the ECR registry
import { addImageTag } from '~/src/state/aws'
import { sendImagePush } from '~/src/events/image-push'

export const triggerEcrPush = {
  handler: async (request, h) => {
    const { repo, tag } = request.params
    const runMode = request.query.runMode ? request.query.runMode : 'service'

    addImageTag(repo, tag, runMode)
    const resp = await sendImagePush(request.sqs, repo, tag)

    return h.response(resp).code(200)
  }
}
