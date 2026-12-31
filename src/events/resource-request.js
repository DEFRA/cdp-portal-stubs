import {
  sendWorkflowEventsBatchMessage,
  workflowEvent
} from '~/src/events/workflow-event'

const repository = 'DEFRA/cdp-tenant-config'

export const sendResourceRequestPr = (
  sqs,
  { runId, workflowRunId, branch }
) => {
  const prNumber = 99

  return send(sqs, 'resource-request-pr', {
    runId,
    workflowRunId: String(workflowRunId),
    workflowRunUrl: workflowRunUrl(workflowRunId),
    repository,
    branch,
    prUrl: `https://github.com/${repository}/pull/${prNumber}`,
    prNumber
  })
}

export const sendResourceRequestFailed = (sqs, { runId, workflowRunId }) => {
  return send(sqs, 'resource-request-failed', {
    runId,
    workflowRunId: String(workflowRunId),
    workflowRunUrl: workflowRunUrl(workflowRunId)
  })
}

function workflowRunUrl(workflowRunId) {
  return `https://github.com/${repository}/actions/runs/${workflowRunId}`
}

function send(sqs, eventType, payload) {
  const event = workflowEvent(eventType, payload)
  return sendWorkflowEventsBatchMessage(
    [{ Id: crypto.randomUUID(), MessageBody: JSON.stringify(event) }],
    eventType,
    sqs,
    1
  )
}
