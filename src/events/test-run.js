import { ecsTestRunEvent } from '~/src/events/payloads/ecs-taskrun-event'
import { sendToEcsQueue } from '~/src/events/ecs-queue'

const steps = [
  { status: 'PENDING', desiredStatus: 'RUNNING', delay: 1 },
  { status: 'RUNNING', desiredStatus: 'RUNNING', delay: 2 },
  { status: 'RUNNING', desiredStatus: 'STOPPED', delay: 3 },
  { status: 'STOPPED', desiredStatus: 'STOPPED', delay: 4, exitCode: 0 }
]

/**
 * @param {import('@aws-sdk/client-sqs').SQSClient} sqs
 * @param {{ awsAccount: string, zone: string, image: string, version: string, taskArn: string, lambdaId: string, taskId: number }} testRun
 */
export const sendTestRunMessages = async (sqs, testRun) => {
  for (const { status, desiredStatus, delay, exitCode } of steps) {
    const payload = ecsTestRunEvent(
      testRun.awsAccount,
      testRun.zone,
      testRun.image,
      testRun.version,
      testRun.taskArn,
      testRun.lambdaId,
      testRun.taskId,
      status,
      desiredStatus,
      exitCode
    )
    await sendToEcsQueue(sqs, payload, delay)
  }
}
