# Architecture

```
src/
  fakes/       answer calls as if they were the real service
    github/      REST, GraphQL and workflows, e.g. create-service.yml
    aws/         deployments, test runs, migrations, and mono-lambda: shuttering, secrets, Slack, Grafana
    microsoft/   sign in and user search
    admin/       our own /_admin endpoints
  state/       everything the stubs remember, in memory
    platform.js   services in each environment, with their URLs, queues, topics, buckets and databases
    github.js     GitHub repos and deployment files
    aws.js        image tags and what is deployed
    people.js     teams
    fixed-people.js   GitHub, Microsoft and login users, which never change
    grafana.js    playground dashboards and alerts
    slack.js      Slack messages the portal sent
    sessions.js   signed-in users
  events/      send messages to the portal through SQS queues
  config/      settings only: port, queue URLs, environments
  helpers/     shared tools: logging, SQS client
  health/      health check endpoint
```

A request to a fake does two things, in this order:

1. Changes the state through a function, e.g. `createTenant()`.
2. Sends the result to the portal, e.g. `sendPlatformStatePayloadForAllEnvs()`.

`src/fakes/github/workflows/create-service.js` is the example to copy.

Rules:

- Only `state/` remembers things. Other code changes them through its functions, never directly.
- `state/` does not import from `fakes/` or `events/`.
- `events/` reads the state and sends messages. It never changes the state.
- Fakes do not import each other. They share data through `state/`.

## Starting data

The stubs start with the same data every time. Changes made while they run are lost on restart.

- Services: `src/state/init-platform-state.js`
- GitHub repos: `src/state/github.js`
- Images: `src/state/aws.js`
- Teams: `src/state/people.js`
- GitHub, Microsoft and login users: `src/state/fixed-people.js`

## Platform state

`src/state/platform.js` is our model of what exists in Terraform and other infrastructure, for every environment.

1. On startup `initPlatformState()` adds the default services. Its input is like the config sent to `create-service.yml`, and
   `createTenant()` expands it into the model the real mono-lambda sends.
2. A fake changes it through a function, e.g. `changeShutterState()` when a URL is shuttered.
3. `sendPlatformStatePayload()` sends all services of one environment to cdp-portal-backend, on the `lambda-events` queue. It
   takes a delay in seconds, to simulate how long the real change takes.
