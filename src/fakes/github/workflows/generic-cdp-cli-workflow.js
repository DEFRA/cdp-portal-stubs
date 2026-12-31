import {
  parseCommand,
  parseCommandArray
} from '~/src/fakes/github/workflows/cdp-cli/parse-command'
import { sendResourceRequestFailed } from '~/src/events/resource-request'
import { handleTeamCommands } from '~/src/fakes/github/workflows/cdp-cli/team-commands'
import { handleTenantCommands } from '~/src/fakes/github/workflows/cdp-cli/tenant-commands'

export const genericCdpCliWorkflow = async (request, workflowRunId) => {
  const inputs = request.payload.inputs ?? {}
  const runId = inputs.run_id ?? 'stub-run-id'
  const branch = inputs.use_branch ?? ''
  const commands = parseCommandArray(inputs.commands)
  const shouldFail = commands.some((command) =>
    command.toUpperCase().includes('BLOWUP')
  )

  // Failure simulation
  if (shouldFail) {
    await sendResourceRequestFailed(request.sqs, { runId, workflowRunId })
    return
  }

  // Rough mocks of what the commands actually do...
  const parsedCommands = commands.map(parseCommand)
  for (const cmd of parsedCommands) {
    if (cmd.namespace === 'team') {
      await handleTeamCommands(request, cmd)
    } else if (cmd.namespace === 'tenant-config') {
      await handleTenantCommands(request, cmd, workflowRunId, runId, branch)
    }
  }
}
