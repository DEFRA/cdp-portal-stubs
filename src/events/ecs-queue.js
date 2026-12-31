import { SendMessageCommand } from '@aws-sdk/client-sqs'
import { config } from '~/src/config'

export const sendToEcsQueue = (sqs, payload, delay = 0) => {
  return sqs.send(
    new SendMessageCommand({
      QueueUrl: config.get('sqsEcsQueue'),
      MessageBody: JSON.stringify(payload),
      DelaySeconds: delay,
      MessageAttributes: {},
      MessageSystemAttributes: {}
    })
  )
}
