import { findDeploymentFile } from '~/src/state/github'

const getContentController = {
  handler: async (request, h) => {
    const repo = request.params.repo
    const path = decodeURIComponent(request.params.path)

    request.logger.info(`serving ${repo} / ${path}`)
    const content = lookupContent(repo, path)
    if (content === null) {
      return h.response().code(404) // TODO: find out what github actually returns
    }
    return h.response(JSON.stringify(content)).code(200)
  }
}

const getCdpDeploymentsFile = (path) => {
  if (path.includes('environments') && path.endsWith('.json')) {
    const parts = path.split('/')
    const environment = parts[1]
    const serviceName = parts[3]?.split('.').at(0)
    return findDeploymentFile(environment, serviceName)
  }

  return null
}

const lookupContent = (repo, path) => {
  switch (repo) {
    case 'cdp-app-deployments':
      return getCdpDeploymentsFile(path)
    default:
      return null
  }
}

export { getContentController }
