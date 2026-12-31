import { environments } from '~/src/config/environments'

const topicsFrontendService = [
  { topic: { name: 'cdp' } },
  { topic: { name: 'service' } },
  { topic: { name: 'node' } },
  { topic: { name: 'frontend' } }
]
const topicsBackendService = [
  { topic: { name: 'cdp' } },
  { topic: { name: 'service' } },
  { topic: { name: 'node' } },
  { topic: { name: 'backend' } }
]
const topicsTestSuite = [
  { topic: { name: 'cdp' } },
  { topic: { name: 'environment' } },
  { topic: { name: 'test-suite' } },
  { topic: { name: 'test' } }
]

const repos = [
  {
    name: 'cdp-portal-frontend',
    topics: topicsFrontendService,
    team: 'cdp-platform',
    createdAt: '2016-12-05T11:21:25Z'
  },
  {
    name: 'cdp-portal-backend',
    topics: topicsBackendService,
    team: 'cdp-platform',
    createdAt: '2016-12-05T11:21:25Z'
  },
  {
    name: 'cdp-self-service-ops',
    topics: topicsBackendService,
    team: 'cdp-platform',
    createdAt: '2016-12-05T11:21:25Z'
  },
  {
    name: 'cdp-env-test-suite',
    topics: topicsTestSuite,
    team: 'cdp-platform',
    createdAt: '2016-12-05T11:21:25Z'
  },
  {
    name: 'cdp-postgres-service',
    topics: topicsBackendService,
    team: 'cdp-platform',
    createdAt: '2016-12-05T11:21:25Z'
  },
  {
    name: 'tenant-full-service',
    topics: topicsBackendService,
    team: 'cdp-tenant-1',
    createdAt: '2016-12-05T11:21:25Z'
  },
  {
    name: 'tenant-backend',
    topics: topicsBackendService,
    team: 'cdp-tenant-1',
    createdAt: '2024-12-05T11:21:25Z'
  }
]

const deploymentFiles = Object.fromEntries(
  environments.map((environment) => [environment, {}])
)

export const addRepo = ({ name, team }) => {
  repos.push({
    name,
    topics: [],
    team,
    createdAt: new Date().toISOString()
  })
}

export const findRepo = (name) => {
  return repos.find((repo) => repo.name === name)
}

export const listRepos = () => {
  return [...repos]
}

export const saveDeploymentFile = (environment, service, file) => {
  deploymentFiles[environment][service] = file
}

export const findDeploymentFile = (environment, service) => {
  return deploymentFiles[environment][service]
}
