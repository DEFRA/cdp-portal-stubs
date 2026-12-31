import { generateRepoData } from '~/src/fakes/github/repo-data'
import { findRepo } from '~/src/state/github'

const getRepoController = {
  handler: async (request, h) => {
    const { org, repo } = request.params

    if (findRepo(repo)) {
      return h.response(generateRepoData(org, repo)).code(200)
    }

    return h
      .response({
        message: 'Not Found',
        documentation_url: 'https://docs.github.com/rest',
        status: '404'
      })
      .code(404)
  }
}

export { getRepoController }
