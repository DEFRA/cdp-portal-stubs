import crypto from 'node:crypto'
import { createLogger } from '~/src/helpers/logging/logger'
import { environmentMappings } from '~/src/config/environments'
import { sendTestRunMessages } from '~/src/events/test-run'

const logger = createLogger()

async function runTestSuite(sqs, payload) {
  logger.info(payload.Message)

  const msg = JSON.parse(payload.Message)

  logger.info(`Running test suite ${msg.image}:${msg.image_version}`)

  if (msg.desired_count > 0) {
    await sendTestRunMessages(sqs, {
      awsAccount: environmentMappings[msg.environment],
      zone: msg.zone,
      image: msg.image,
      version: msg.image_version,
      taskArn: `arn:aws:ecs:eu-west-2:000000000000:task/env-ecs-public/${crypto.randomUUID()}`,
      lambdaId: crypto.randomUUID(),
      taskId: Math.floor(Math.random() * 1000000)
    })
  }
}

export { runTestSuite }
