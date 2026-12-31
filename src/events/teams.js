import {
  sendWorkflowEventsBatchMessage,
  workflowEvent
} from '~/src/events/workflow-event'

import { listTeams } from '~/src/state/people'

export async function sendTeams(sqs, delay = 0) {
  const payload = JSON.stringify(
    workflowEvent('teams', {
      teams: listTeams()
    })
  )

  const msg = {
    Id: crypto.randomUUID(),
    MessageBody: payload
  }

  await sendWorkflowEventsBatchMessage([msg], 'teams', sqs, delay)
}
