import {
  sendDeploymentMessages,
  sendUndeployMessages
} from '~/src/events/deployment'
import { replaceRunningService } from '~/src/state/aws'
import { createLogger } from '~/src/helpers/logging/logger'
import { environmentMappings } from '~/src/config/environments'
import crypto from 'node:crypto'

const logger = createLogger()

/**
 * Simulates deployment triggered directly via the lambda
 * @param {import('@aws-sdk/client-sqs').SQSClient} sqs
 * @param {string} message - JSON string containing the sns message body
 * @return {Promise<void>}
 */
async function deployViaLambda(sqs, message) {
  const deployment = JSON.parse(message)
  const environment = deployment.environment
  const service = deployment.name
  const awsAccount = environmentMappings[environment]

  const context = {
    deploymentId: deployment.deployed_by.deployment_id,
    image: deployment.container_image,
    version: deployment.container_version,
    taskId: Math.floor(Math.random() * 1000000),
    lambdaId: `ecs-svc/${crypto.randomUUID()}`,
    taskArns: Array.from(
      { length: deployment.desired_count },
      () =>
        `arn:aws:ecs:eu-west-2:${awsAccount}:task/${environment}-ecs-${
          deployment.zone
        }/${crypto.randomBytes(16).toString('hex')}`
    ),
    zone: deployment.zone,
    awsAccount
  }

  logger.info(`deploying ${context.deploymentId} ${service} to ${environment}`)
  const previous = replaceRunningService(environment, service, context)

  if (previous) {
    logger.info(`undeploying ${previous.deploymentId} ${service}`)
    await sendUndeployMessages(sqs, previous)
  }
  await sendDeploymentMessages(sqs, context)
}

export { deployViaLambda }
