import { codebuildStateChange } from '~/src/events/payloads/codebuild-state-change'
import { lambdaCodebuildCreate } from '~/src/events/payloads/lambda-codebuild-create'
import { sendToEcsQueue } from '~/src/events/ecs-queue'

/**
 * @param {import('@aws-sdk/client-sqs').SQSClient} sqs
 * @param {{ awsAccount: string, buildId: string, request: { service: string, cdpMigrationId: string } }} migration
 */
export const sendMigrationMessages = async (
  sqs,
  { awsAccount, buildId, request }
) => {
  const { service, cdpMigrationId } = request

  await sendToEcsQueue(
    sqs,
    lambdaCodebuildCreate(
      awsAccount,
      service,
      cdpMigrationId,
      buildId,
      request
    ),
    1
  )
  await sendToEcsQueue(
    sqs,
    codebuildStateChange(awsAccount, service, buildId, 'IN_PROGRESS'),
    2
  )
  await sendToEcsQueue(
    sqs,
    codebuildStateChange(awsAccount, service, buildId, 'SUCCEEDED'),
    4
  )
}
