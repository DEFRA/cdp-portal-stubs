import { sendResourceRequestPr } from '~/src/events/resource-request'

/**
 * A partial mock of the create-tenant-resource flow.
 * Doesn't currently create anything, but sends back the messages.
 *
 * @param {{}} request
 * @param {{ namespace: string|null, action:string|null, args: {} }} cmd
 * @param {string} workflowRunId
 * @param {string} runId
 * @param {string|null} branch
 */
export const handleTenantCommands = async (
  request,
  cmd,
  workflowRunId,
  runId = 'stub-run-id',
  branch = null
) => {
  if (!branch) return

  // TODO: actually update the tenant model with the new resources.

  await sendResourceRequestPr(request.sqs, { runId, workflowRunId, branch })
}
