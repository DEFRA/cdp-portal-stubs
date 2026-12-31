import {
  createTeamValidator,
  removeTeamValidator,
  updateTeamValidator
} from '~/src/fakes/github/workflows/cdp-cli/team-validators'
import Joi from 'joi'
import { addTeam, removeTeam, updateTeam } from '~/src/state/people'
import { sendTeams } from '~/src/events/teams'

/**
 * @param {{}} request
 * @param {{ namespace: string|null, action:string|null, args: {} }} cmd
 */
export const handleTeamCommands = async (request, cmd) => {
  request.logger.info(`cdp-generic-cli team ${JSON.stringify(cmd)}`)
  const inputs = inputToTeam(cmd.args)

  switch (cmd.action) {
    case 'add':
      request.logger.info(`creating team ${JSON.stringify(inputs)}`)
      Joi.assert(inputs, createTeamValidator)
      addTeam(inputs)
      break
    case 'update':
      request.logger.info(`updating team ${JSON.stringify(inputs)}`)
      Joi.assert(inputs, updateTeamValidator)
      updateTeam(inputs)
      break
    case 'remove':
      request.logger.info(`removing team ${JSON.stringify(inputs)}`)
      Joi.assert(inputs, removeTeamValidator)
      removeTeam(inputs.team_id)
      break
    case 'publish':
      await sendTeams(request.sqs)
      break
  }
}

function inputToTeam(input) {
  const slack = {}
  if (input.slack_prod) {
    slack.prod = input.slack_prod
  }
  if (input.slack_non_prod) {
    slack.prod = input.slack_non_prod
  }
  if (input.slack_team) {
    slack.prod = input.slack_team
  }

  const team = {
    team_id: input.team_id,
    name: input.team_name,
    description: input.description,
    service_code: input.service_code,
    delivery_group_id: input.delivery_group_id,
    github: input.github
  }
  if (slack && slack !== {}) {
    team.slack_channels = slack
  }
  return Object.fromEntries(
    Object.entries(team).filter(([, value]) => value !== null)
  )
}
