import { createService } from '~/src/fakes/github/workflows/create-service'
import { getPlatformState } from '~/src/state/platform'
import { findRepo } from '~/src/state/github'
import { imageTags } from '~/src/state/aws'
import { environments } from '~/src/config/environments'
import { config } from '~/src/config'

describe('#createService', () => {
  const sent = []
  const sentTo = (queue) =>
    sent.filter((message) => message.QueueUrl === config.get(queue))

  beforeAll(async () => {
    await createService({
      logger: { info: jest.fn() },
      sqs: { send: async (command) => sent.push(command.input) },
      payload: {
        inputs: {
          service: 'my-service',
          template_repo: 'cdp-node-backend-template@main',
          config: JSON.stringify({
            zone: 'protected',
            mongo_enabled: true,
            type: 'Microservice',
            subtype: 'Backend',
            team: 'platform',
            github_team: 'cdp-platform'
          })
        }
      }
    })
  })

  test('adds the service to every environment', () => {
    for (const environment of environments) {
      const { metadata, tenant } = getPlatformState()[environment]['my-service']
      expect(metadata.teams).toEqual(['platform'])
      expect(tenant.tenant_config.mongo).toBe(true)
    }
  })

  test('adds the GitHub repo and its images', () => {
    expect(findRepo('my-service').team).toBe('cdp-platform')
    expect(imageTags('my-service')).toEqual(['0.1.0', '0.2.0', '0.3.0'])
  })

  test('sends the platform state for every environment', () => {
    const messages = sentTo('sqsLambdaEvents').map((message) =>
      JSON.parse(message.MessageBody)
    )

    expect(messages).toHaveLength(environments.length)
    for (const { event_type: eventType, payload } of messages) {
      expect(eventType).toBe('platform_state')
      expect(payload.tenants).toHaveProperty('my-service')
    }
  })

  test('sends an image push for each tag', () => {
    const tags = sentTo('sqsEcrQueue').map(
      (message) => JSON.parse(message.MessageBody).detail['image-tag']
    )
    expect(tags).toEqual(['0.1.0', '0.2.0', '0.3.0'])
  })

  test('lists the service in app config for every environment', () => {
    const appConfigs = sentTo('sqsGitHubWorkflowEvents')
      .flatMap((batch) => batch.Entries)
      .map((entry) => JSON.parse(entry.MessageBody))
      .filter((event) => event.eventType === 'app-config')

    expect(appConfigs).toHaveLength(environments.length)
    for (const { payload } of appConfigs) {
      expect(payload.entities).toContain('my-service')
    }
  })
})
