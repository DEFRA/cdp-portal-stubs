import crypto from 'node:crypto'
import { createLogger } from '~/src/helpers/logging/logger'
import { environmentMappings } from '~/src/config/environments'
import { sendMigrationMessages } from '~/src/events/migration'

const logger = createLogger()

export const runMigration = async (sqs, payload) => {
  logger.info(payload.Message)

  const msg = JSON.parse(payload.Message)
  const { service, environment, version } = msg
  const awsAccount = environmentMappings[environment]

  logger.info(
    `Migration triggered in ${environment} for ${service} version ${version}`
  )

  await sendMigrationMessages(sqs, {
    awsAccount,
    buildId: `arn:aws:codebuild:eu-west-2:${awsAccount}:build/${service}-liquibase:${crypto.randomUUID()}`,
    request: msg
  })
}
