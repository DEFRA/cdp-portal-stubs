import crypto from 'node:crypto'
import Joi from 'joi'
import { sendGrafanaSnapshot } from '~/src/events/grafana-snapshot'

const schema = Joi.object({
  request_id: Joi.string(),
  dashboard_names: Joi.array().items(Joi.string())
}).unknown(true)

export const createGrafanaSnapshotHandler = async (server, payload) => {
  Joi.assert(payload, schema)

  const snapshotUrls = payload.dashboard_names.map((name) => ({
    dashboard_name: name,
    dashboard_uid: crypto.randomUUID(),
    url: `http://metrics/dashboard/${name}/snapshot/${crypto.randomUUID()}`
  }))

  server.logger.info(snapshotUrls, 'create_grafana_snapshot sending SQS')

  await sendGrafanaSnapshot(server.sqs, {
    requestId: payload.request_id,
    snapshotUrls
  })
}
