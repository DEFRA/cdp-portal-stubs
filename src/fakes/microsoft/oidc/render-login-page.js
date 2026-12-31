import { listLoginUsers } from '~/src/state/fixed-people'
import { oidcBasePath } from '~/src/fakes/microsoft/oidc/oidc-config'

const userToLink = ([key, user], query) => {
  return `<li><a id='${key}' href='${oidcBasePath}/authorize${query}&user=${key}'>${user.username}</a> - <i>${user.id}</i></li>`
}

const renderLoginPage = (url, h) => {
  const queryParams = new URL(url).search
  const page = `
        <head><title>CDP-Portal-Stubs - Login Stub</title></head>
        <div style="margin: 5%">
        <h1>CDP-Portal-Stubs - Login Stub</h1>
        <pr>Select a user to login as:</pr>
        <ul>
        ${Object.entries(listLoginUsers())
          .map((user) => userToLink(user, queryParams))
          .join('')}
        </ul>

        <br/><br/>
        <pre>DEBUG:\n${decodeURIComponent(
          queryParams.replace('?', '').replaceAll('&', '\n')
        )}</pre>
        </div>
        `
  return h.response(page).header('content-type', 'text/html').code(200)
}

export { renderLoginPage }
