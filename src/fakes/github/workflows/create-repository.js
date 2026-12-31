import { addRepo } from '~/src/state/github'

export async function createRepository(request, inputs) {
  const repositoryName = inputs.repositoryName

  if (!repositoryName) {
    throw Error('Missing repository name')
  }

  addRepo({ name: repositoryName, team: inputs.team })
}
