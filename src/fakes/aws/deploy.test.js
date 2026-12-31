import { deployViaLambda } from '~/src/fakes/aws/deploy'

const deployment = (version) =>
  JSON.stringify({
    environment: 'prod',
    name: 'my-service',
    container_image: 'my-service',
    container_version: version,
    desired_count: 1,
    zone: 'protected',
    deployed_by: { deployment_id: `deployment-${version}` }
  })

const taskStatuses = (sqs) =>
  sqs.send.mock.calls
    .map(([command]) => JSON.parse(command.input.MessageBody).detail)
    .filter((detail) => detail.lastStatus)
    .map((detail) => detail.lastStatus)

describe('#deployViaLambda', () => {
  test('stops the running version before starting the new one', async () => {
    await deployViaLambda({ send: jest.fn() }, deployment('0.1.0'))

    const sqs = { send: jest.fn() }
    await deployViaLambda(sqs, deployment('0.2.0'))

    expect(taskStatuses(sqs)).toEqual([
      'STOPPING',
      'STOPPED',
      'PROVISIONING',
      'PENDING',
      'ACTIVATING',
      'RUNNING'
    ])
  })
})
