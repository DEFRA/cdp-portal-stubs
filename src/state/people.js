/**
 * @typedef {{team_id: string, name: string, description: string, github: string|null, service_code: string|null, slack_channels: { prod: string, non_prod: string, team: string }, delivery_group_id: string|null}} Team
 * @type {Team[]}
 */
let teams = [
  {
    team_id: 'platform',
    name: 'Platform',
    description: 'The team that runs the platform',
    github: 'cdp-platform',
    slack_channels: {
      team: 'cdp-platform-team',
      prod: 'cdp-platform-alerts',
      non_prod: 'cdp-platform-non-prod-alerts'
    }
  },
  {
    team_id: 'tenantteam1',
    name: 'TenantTeam1',
    description: 'A test team',
    github: 'cdp-tenant-1',
    slack_channels: {
      team: 'tenantteam1',
      prod: 'tenantteam1-prod-alerts',
      non_prod: 'tenantteam1-non-prod-alerts'
    },
    delivery_group_id: 'delivery-group-id'
  }
]

function listTeams() {
  return structuredClone(teams)
}

function addTeam(team) {
  if (!teams.some((t) => t.team_id === team.team_id)) {
    teams.push(team)
  }
}

function updateTeam({ team_id: teamId, ...changes }) {
  const team = teams.find((t) => t.team_id === teamId)

  if (!team) {
    throw new Error(`Team ${teamId} not found`)
  }

  for (const [key, value] of Object.entries(changes)) {
    if (value) {
      team[key] = value
    }
  }
}

function removeTeam(teamId) {
  teams = teams.filter((t) => t.team_id !== teamId)
}

export { listTeams, addTeam, updateTeam, removeTeam }
