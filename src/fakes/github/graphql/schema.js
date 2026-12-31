import { makeExecutableSchema } from '@graphql-tools/schema'
import { typeDefs } from '~/src/fakes/github/graphql/typedefs'
import { resolvers } from '~/src/fakes/github/graphql/resolvers'

export const githubSchema = makeExecutableSchema({ typeDefs, resolvers })
