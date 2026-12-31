import { ecsDeploymentEvent } from '~/src/events/payloads/ecs-deployment-event'
import { lambdaDeploymentUpdate } from '~/src/events/payloads/lambda-deployment-update'
import { ecsDeployStatusChangeEvent } from '~/src/events/payloads/ecs-deploy-status-change-event'
import { sendToEcsQueue } from '~/src/events/ecs-queue'

/**
 * @param {import('@aws-sdk/client-sqs').SQSClient} sqs
 * @param {{ deploymentId: string, image: string, version: string, taskId: string, lambdaId: string, taskArns: string[], zone: string, awsAccount: string }} context
 * @return {Promise<void>}
 */
async function sendDeploymentMessages(sqs, context) {
  const lambdaUpdated = lambdaDeploymentUpdate(
    context.awsAccount,
    context.zone,
    context.image,
    context.deploymentId,
    context.lambdaId,
    context.taskId
  )

  await sendToEcsQueue(sqs, lambdaUpdated, 1)

  const flow = [
    { status: 'PROVISIONING', desiredStatus: 'RUNNING', delay: 1 },
    { status: 'PENDING', desiredStatus: 'RUNNING', delay: 2 },
    { status: 'ACTIVATING', desiredStatus: 'RUNNING', delay: 3 },
    { status: 'RUNNING', desiredStatus: 'RUNNING', delay: 5 }
  ]

  await sendDeploymentEvents(sqs, context, flow)

  const deployStatusChangeEvent = ecsDeployStatusChangeEvent(
    context.awsAccount,
    new Date(),
    context.lambdaId,
    'SERVICE_DEPLOYMENT_COMPLETED',
    `ECS deployment ${context.lambdaId} completed.`
  )
  await sendToEcsQueue(sqs, deployStatusChangeEvent, 5)
}

async function sendUndeployMessages(sqs, context) {
  const flow = [
    { status: 'STOPPING', desiredStatus: 'STOPPED', delay: 1 },
    { status: 'STOPPED', desiredStatus: 'STOPPED', delay: 2 }
  ]

  await sendDeploymentEvents(sqs, context, flow)
}

async function sendReplaceMessages(sqs, previous, next) {
  if (previous) {
    await sendUndeployMessages(sqs, previous)
  }
  await sendDeploymentMessages(sqs, next)
}

async function sendDeploymentEvents(sqs, ctx, flow) {
  for (const taskArn of ctx.taskArns) {
    for (const step of flow) {
      const payload = ecsDeploymentEvent(
        ctx.awsAccount,
        ctx.zone,
        ctx.image,
        ctx.version,
        ctx.deploymentId,
        ctx.lambdaId,
        ctx.taskId,
        step.status,
        step.desiredStatus,
        taskArn
      )
      await sendToEcsQueue(sqs, payload, step.delay)
    }
  }
}

export { sendReplaceMessages }
