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
  'cdp-user-service': {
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

function addImageRepo(name, tags) {
  if (imageRepos[name] === undefined) {
    imageRepos[name] = { tags: [...tags] }
  }
}

function addImageTag(name, tag, runMode) {
  if (imageRepos[name] === undefined) {
    imageRepos[name] = { runMode, tags: [] }
  }
  imageRepos[name].tags.push(tag)
}

function imageTags(name) {
  return [...imageRepos[name].tags]
}

function listImageRepos() {
  return structuredClone(imageRepos)
}

/**
 * @return {Object|undefined} the deployment that was running before
 */
function replaceRunningService(environment, service, deployment) {
  const previous = runningServices[environment][service]
  runningServices[environment][service] = deployment
  return previous
}

export {
  addImageRepo,
  addImageTag,
  imageTags,
  listImageRepos,
  replaceRunningService
}
