export const getGitHubTokenController = {
  handler: async (request, h) => {
    request.logger.info('new github token requested', request)
    const oneHourFromNow = new Date(new Date().getTime() + 1000 * 60 * 60)
    return h
      .response({
        status: 200,
        body: {
          token: '123456768',
          expires_at: oneHourFromNow,
          repository: [],
          permissions: []
        }
      })
      .code(200)
  }
}
