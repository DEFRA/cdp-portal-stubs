import { createLogger } from '~/src/helpers/logging/logger'
import {
  sendDeploymentMessages,
  sendUndeployMessages
} from '~/src/events/deployment'
import { replaceRunningService } from '~/src/state/aws'
import { saveDeploymentFile } from '~/src/state/github'
import { environmentMappings } from '~/src/config/environments'
import crypto from 'node:crypto'
import Joi from 'joi'
import { config } from '~/src/config'

const logger = createLogger()

async function commitDeploymentFile(sqs, input) {
  for (const file of input.fileChanges?.additions) {
    await handleFile(sqs, file)
  }
}

async function handleFile(sqs, file) {
  try {
    if (
      !file.path.startsWith('environments/') ||
      !file.path.endsWith('.json')
    ) {
      logger.warn(`${file.path} is not a deployment file, skipping`)
      return
    }

    const decodedContent = Buffer.from(file.contents, 'base64').toString('utf8')
    const deployment = JSON.parse(decodedContent)
    Joi.assert(deployment, deploymentSchema)

    const allowedEnvs = config.get('directDeployments')
    if ((allowedEnvs ?? []).includes(deployment?.cluster?.environment)) {
      logger.info(
        `skipping github deployment for ${deployment?.cluster?.environment}, disabeld via directDeployments`
      )
      return
    }

    await deploy(sqs, deployment)
  } catch (error) {
    logger.error(error)
  }
}

async function deploy(sqs, deploymentFile) {
  if (deploymentFile.deploy === false) {
    return
  }

  const { environment } = deploymentFile.cluster
  const service = deploymentFile.service.name
  const deployment = toEcsDeployment(deploymentFile)

  logger.info(
    `deploying ${deployment.deploymentId} ${service} to ${environment}`
  )
  saveDeploymentFile(environment, service, deploymentFile)
  const previous = replaceRunningService(environment, service, deployment)

  if (previous) {
    logger.info(`undeploying ${previous.deploymentId} ${service}`)
    await sendUndeployMessages(sqs, previous)
  }
  await sendDeploymentMessages(sqs, deployment)
}

function toEcsDeployment({ deploymentId, service, cluster, resources }) {
  return {
    deploymentId,
    image: service.image,
    version: service.version,
    taskId: Math.floor(Math.random() * 1000000),
    lambdaId: `ecs-svc/${crypto.randomUUID()}`,
    taskArns: Array.from({ length: resources.instanceCount }, () =>
      crypto.randomUUID()
    ),
    zone: cluster.zone,
    awsAccount: environmentMappings[cluster.environment]
  }
}

const deploymentSchema = Joi.object({
  deploymentId: Joi.string().guid().required(),
  deploy: Joi.boolean().required(),

  service: Joi.object({
    name: Joi.string().required(),
    image: Joi.string().required(),
    version: Joi.string().required(),
    configuration: Joi.object({
      commitSha: Joi.string().hex().length(40).required()
    }).required(),
    serviceCode: Joi.string().required()
  }).required(),

  cluster: Joi.object({
    environment: Joi.string().valid(...Object.keys(environmentMappings)),
    zone: Joi.string().valid('public', 'protected').required()
  }).required(),

  resources: Joi.object({
    instanceCount: Joi.number().integer().min(0).required(),
    cpu: Joi.number().integer().required(),
    memory: Joi.number().integer().required()
  }).required(),

  metadata: Joi.object({
    user: Joi.object({
      userId: Joi.string().guid().required(),
      displayName: Joi.string().required()
    }),
    deploymentEnvironment: Joi.string()
  })
})

export { commitDeploymentFile }
