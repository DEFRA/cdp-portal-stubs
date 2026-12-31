import { findPlayground, unpromoteDashboard } from '~/src/state/grafana'

export const updatePlaygroundDashboard = {
  handler: async (request, h) => {
    const { service, uid } = request.params

    if (!findPlayground(service)) {
      return h.response({ error: `Service ${service} not found` }).code(404)
    }

    unpromoteDashboard(service, uid)

    return h.response().code(200)
  }
}
