import { deploymentEventListener } from '~/src/fakes/aws/queues/deployments'
import { migrationEventListener } from '~/src/fakes/aws/queues/migrations'
import { monolambdaListener } from '~/src/fakes/aws/queues/mono-lambda'
import { testRunEventListener } from '~/src/fakes/aws/queues/test-runs'

export const awsQueueListeners = {
  plugin: {
    name: 'awsQueueListeners',
    register: function (server) {
      testRunEventListener(server)
      migrationEventListener(server)
      deploymentEventListener(server)
      monolambdaListener(server)
    }
  }
}
