import { SendMessageCommand } from '@aws-sdk/client-sqs'
import { config } from '~/src/config'

export const sendGrafanaSnapshot = (sqs, { requestId, snapshotUrls }) => {
  return sqs.send(
    new SendMessageCommand({
      QueueUrl: config.get('sqsLambdaEvents'),
      MessageBody: JSON.stringify({
        event_type: 'create_grafana_snapshot',
        request_id: requestId,
        snapshot_urls: snapshotUrls
      }),
      MessageAttributes: {},
      MessageSystemAttributes: {}
    })
  )
}
