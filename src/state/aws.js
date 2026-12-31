import { environments } from '~/src/config/environments'

const imageRepos = {
  'cdp-portal-frontend': {
    runMode: 'service',
    tags: ['0.1.0', '0.2.0', '0.3.0']
  },
  'cdp-portal-backend': {
    runMode: 'service',
    tags: ['0.1.0', '0.2.0', '0.3.0']
  },
  'cdp-self-service-ops': {
    runMode: 'service',
    tags: ['0.1.0', '0.2.0', '0.3.0']
  },
  'cdp-env-test-suite': {
    runMode: 'job',
    tags: ['0.1.0']
  },
  'cdp-postgres-service': {
    runMode: 'service',
    tags: ['0.1.0']
  },
  'tenant-full-service': {
    runMode: 'service',
    tags: ['0.1.0']
  }
}

const runningServices = Object.fromEntries(
  environments.map((environment) => [environment, {}])
)

export const addImageRepo = (name, tags) => {
  if (imageRepos[name] === undefined) {
    imageRepos[name] = { tags: [...tags] }
  }
}

export const addImageTag = (name, tag, runMode) => {
  if (imageRepos[name] === undefined) {
    imageRepos[name] = { runMode, tags: [] }
  }
  imageRepos[name].tags.push(tag)
}

export const imageTags = (name) => {
  return [...imageRepos[name].tags]
}

export const listImageRepos = () => {
  return structuredClone(imageRepos)
}

/**
 * @return {Object|undefined} the deployment that was running before
 */
export const replaceRunningService = (environment, service, deployment) => {
  const previous = runningServices[environment][service]
  runningServices[environment][service] = deployment
  return previous
}
