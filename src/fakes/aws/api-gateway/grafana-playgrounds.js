import Joi from 'joi'
import { findPlayground } from '~/src/state/grafana'

const paramsSchema = Joi.object({
  service: Joi.string().min(1).required()
})

export const getGrafanaPlaygroundsController = {
  options: {
    validate: {
      params: paramsSchema
    }
  },
  handler: (request, h) => {
    const { service } = request.params
    const playground = findPlayground(service) ?? {
      dashboards: [],
      alerts: []
    }

    return h
      .response({
        statusCode: 200,
        body: {
          request_id: `stub-${service}`,
          service,
          dashboards: playground.dashboards ?? [],
          alerts: playground.alerts ?? [],
          updated: new Date().toISOString()
        }
      })
      .code(200)
  }
}
