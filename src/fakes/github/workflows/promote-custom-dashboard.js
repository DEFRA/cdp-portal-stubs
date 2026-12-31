import { sendPlatformStatePayload } from '~/src/events/platform-state'
import { addPromotedDashboard, serviceNames } from '~/src/state/platform'
import { environments } from '~/src/config/environments'
import { findPlayground, promoteDashboard } from '~/src/state/grafana'

export const promoteDashboardWorkflow = (request, inputs) => {
  const { service_name: service, dashboard_uid: uid } = inputs

  if (!findPlayground(service)?.dashboards) {
    return
  }

  const dashboard = promoteDashboard(service, uid)
  if (!dashboard) {
    request.logger.error(`unable to find dashboard uid ${uid}`)
    return
  }

  const slug = dashboard.url.split('/').at(-1)
  const publishedUid = determinePromotedUid(service, slug)

  for (const env of environments) {
    if (!serviceNames(env).includes(service)) {
      continue
    }

    addPromotedDashboard(env, service, publishedUid)
    request.logger.info(
      `promoted dashboard ${uid} -> ${publishedUid} in ${env}`
    )
    sendPlatformStatePayload(request.sqs, env, 0)
  }
}

function determinePromotedUid(folderName, slug) {
  const parts = slug.split('-')
  const title = `${folderName} (${parts[parts.length - 1]})`
  const digest = crypto
    .createHash('sha1')
    .update(title)
    .digest('hex')
    .slice(0, 8)

  // Leave room for "-<hash>"
  const maxSlugLen = 40 - digest.length - 1
  return `${slug.slice(0, maxSlugLen)}-${digest}`
}
