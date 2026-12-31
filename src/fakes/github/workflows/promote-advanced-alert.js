import { findPlayground, promoteAlert } from '~/src/state/grafana'

export const promoteAlertWorkflow = (request, inputs) => {
  const { service_name: service, alert_uid: uid } = inputs

  if (!service) {
    request.logger.warn('missing service name')
    return
  }

  if (!findPlayground(service)?.alerts) {
    request.logger.warn(
      `${service} has no alerts or does not exist in playground`
    )
    return
  }

  const alert = promoteAlert(service, uid)
  if (!alert) {
    request.logger.error(`unable to find alert uid ${uid}`)
    return
  }
  request.logger.info(alert)
}
