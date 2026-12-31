import { listImageRepos } from '~/src/state/aws'
import { listRepos } from '~/src/state/github'
import { listSessions } from '~/src/state/sessions'
import { getPlatformState } from '~/src/state/platform'
import { listTeams } from '~/src/state/people'
import { listPlaygrounds } from '~/src/state/grafana'

const dataController = {
  handler: async (request, h) => {
    const data = {
      github: listRepos(),
      ecr: listImageRepos(),
      platform: getPlatformState(),
      teams: listTeams(),
      users: [],
      sessions: listSessions(),
      grafanaPlaygrounds: listPlaygrounds()
    }

    return h.response(data).code(200)
  }
}

export { dataController }
