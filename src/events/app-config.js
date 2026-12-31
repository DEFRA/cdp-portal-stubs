import {
  sendWorkflowEventsBatchMessage,
  workflowEvent
} from '~/src/events/workflow-event'
import { environmentMappings } from '~/src/config/environments'
import crypto from 'node:crypto'
import { serviceNames } from '~/src/state/platform'

export const sendAppConfig = async (sqs, delay = 1) => {
  const environments = Object.keys(environmentMappings)
  const versionEventType = 'app-config-version'
  const versionBatch = environments.map((environment) => {
    const payload = JSON.stringify(
      workflowEvent(versionEventType, {
        commitSha: crypto.randomBytes(20).toString('hex'),
        commitTimestamp: new Date().toISOString(),
        environment
      })
    )
    return {
      Id: crypto.randomUUID(),
      MessageBody: payload
    }
  })

  const entitiesEventType = 'app-config'
  const entitiesBatch = environments.map((environment) => {
    const payload = JSON.stringify(
      workflowEvent(entitiesEventType, {
        commitSha: crypto.randomBytes(20).toString('hex'),
        commitTimestamp: new Date().toISOString(),
        environment,
        entities: serviceNames(environment)
      })
    )
    return {
      Id: crypto.randomUUID(),
      MessageBody: payload
    }
  })
  await sendWorkflowEventsBatchMessage(
    versionBatch,
    versionEventType,
    sqs,
    delay
  )
  await sendWorkflowEventsBatchMessage(
    entitiesBatch,
    entitiesEventType,
    sqs,
    delay
  )
}
