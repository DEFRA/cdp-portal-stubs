import { createTenant } from '~/src/state/platform'
import { addRepo } from '~/src/state/github'
import { addImageRepo } from '~/src/state/aws'
import { sendPlatformStatePayloadForAllEnvs } from '~/src/events/platform-state'
import { sendImagePushes } from '~/src/events/image-push'
import { sendAppConfig } from '~/src/events/app-config'

const initialImageTags = ['0.1.0', '0.2.0', '0.3.0']

/**
 * Fakes create-service.yml in cdp-tenant-config
 * @param {{ payload: { inputs: { service: string, config: string, template_repo: string } } }} request
 */
export const createService = async (request) => {
  const { inputs } = request.payload
  const { service } = inputs
  const tenantConfig = JSON.parse(inputs.config)

  request.logger.info(`Create-service workflow ${JSON.stringify(inputs)}`)

  createTenant(service, tenantConfig)
  addRepo({ name: service, team: tenantConfig.github_team })
  addImageRepo(service, initialImageTags)

  await sendPlatformStatePayloadForAllEnvs(request.sqs)
  await sendImagePushes(request.sqs, service, 0)
  await sendAppConfig(request.sqs, 2)
}
