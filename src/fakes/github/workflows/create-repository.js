import { addRepo } from '~/src/state/github'

export const createRepository = async (request, inputs) => {
  const repositoryName = inputs.repositoryName

  if (!repositoryName) {
    throw Error('Missing repository name')
  }

  addRepo({ name: repositoryName, team: inputs.team })
}
