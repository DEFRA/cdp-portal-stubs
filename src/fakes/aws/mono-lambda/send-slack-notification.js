import Joi from 'joi'
import { addSlackMessage } from '~/src/state/slack'

const schema = Joi.object({
  team: Joi.string(),
  message: Joi.object({
    channel: Joi.string().required(),
    attachments: Joi.array()
  })
}).unknown(true)

export const sendSlackNotificationHandler = async (server, payload) => {
  Joi.assert(payload, schema)

  server.logger.info(
    `sending slack message to ${payload.message.channel}`,
    payload
  )

  addSlackMessage(payload.message)
}
