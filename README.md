# CDP Portal Stubs

A set of stubs for mocking calls to Github, Aws and Microsoft OIDC for the cdp-portal suite of applications.

- [CDP Portal Stubs](#cdp-portal-stubs)

  - [What it currently provides](#what-it-currently-provides)
  - [Setup](#setup)

    - [Redis](#redis)
    - [Localstack](#localstack)
      - [Create queues](#create-queues)
      - [Slack notifications via mono-lambda](#slack-notifications-via-mono-lambda)
    - [Start cdp-portal-stubs](#start-cdp-portal-stubs)
    - [start cdp-portal-backend](#start-cdp-portal-backend)
    - [start cdp-self-service-ops](#start-cdp-self-service-ops)
    - [Start cdp-user-services](#start-cdp-user-service-backend)
    - [Start cdp-portal-frontend](#start-cdp-portal-frontend)

  - [Test Data](#test-data)

## What it currently provides

Mock calls for github apis:

- Get repo content
- Get repo data
- Trigger workflow
- Various graphql queries for listing teams, users and repos, and for committing files

## Default Data Set

See `~/src/config/mock-data.js` for the starting data set. As the stub is used thse records are updated. Note: these are
NOT currently persistent across restarts.

## Admin Endpoints

`POST /_admin/trigger-ecr-push/{repo}/{tag}?runMode=service` - simulates a docker image being published. runmode can be service or job.

`GET /_admin/oidc/sessions` - dumps the current ODIC sessions

`GET /_admin/data` - dumps the current state of the mock github/ecr/tenant data

## Setup

### Redis

[https://redis.io/docs/getting-started/installation](https://redis.io/docs/getting-started/installation)

### Localstack

```bash
docker run -d -p 4566:4566 -p 4510-4559:4510-4559 localstack/localstack:latest
```

#### Create queues

Run this whole block after starting LocalStack. It creates the queues and topics used by the local stubbed portal stack.

```bash
awslocal sqs create-queue --queue-name ecs-deployments --region eu-west-2
awslocal sqs create-queue --queue-name ecr-push-events --region eu-west-2
awslocal sqs create-queue --queue-name cdp_workflow_events --region eu-west-2
awslocal sqs create-queue --queue-name run-test-from-portal
awslocal sns create-topic --name run-test-topic
awslocal sns subscribe --topic-arn arn:aws:sns:eu-west-2:000000000000:run-test-topic --protocol sqs --notification-endpoint  arn:aws:sqs:eu-west-2:000000000000:run-test-from-portal
awslocal sqs create-queue --queue-name secret_management_updates
awslocal sns create-topic --name mono-lambda-trigger-topic --region eu-west-2
awslocal sqs create-queue --queue-name monolambda --region eu-west-2
awslocal sns subscribe --topic-arn arn:aws:sns:eu-west-2:000000000000:mono-lambda-trigger-topic --protocol sqs --notification-endpoint arn:aws:sqs:eu-west-2:000000000000:monolambda --region eu-west-2
```

#### Slack notifications via mono-lambda

The `cdp-portal-backend` `Stubbed` launch profile publishes Slack notifications to the local mono-lambda SNS topic:

```bash
LambdaEvents__TopicArn=arn:aws:sns:eu-west-2:000000000000:mono-lambda-trigger-topic
TenantResourceRequested__SlackChannel=cdp-localhost-slack
```

`cdp-portal-stubs` reads that topic through the `monolambda` queue, which the LocalStack setup above creates. Override the queue with `SQS_MONOLAMBDA`.

To check a resource request triggered a Slack notification, clear any old messages, create the resource in the portal, then list captured Slack notifications:

```bash
curl -X DELETE http://localhost:3939/_admin/slack
curl http://localhost:3939/_admin/slack | jq
```

The backend log should include:

```text
Publishing Slack notification via mono-lambda for channel "cdp-localhost-slack"
Triggered MonoLambda event, environment:"management" of type "send_slack_notification" ... status: OK
```

The captured Slack message should contain:

```json
{
  "channel": "cdp-localhost-slack"
}
```

### Stub resource request failure

`generic-cdp-cli-workflow.yml` dispatches from portal can now simulate failure as well as success.

- Normal resource names follow the happy path and emit `resource-request-pr`.
- If any generated CDP CLI command contains `blowup` (for example, an S3 bucket name of `blowup`), stubs emit `resource-request-failed` instead.

This allows local end-to-end testing of both paths without changing code between runs.

### Setup cdp-portal-stubs

This service uses Node.js 24 (see `.nvmrc`). Copy `.env.example` to `.env` for local overrides; `npm run dev` and `npm start` load it with `--env-file-if-exists=.env`.

```bash
npm install
cp .env.example .env
```

### Start cdp-portal-stubs

Run in watch (dev) mode:

> Note with watch mode your refresh tokens will not work. You will have to sign out and in again to get a valid token

```bash
npm run dev
```

Run:

```bash
npm start
```

### Start cdp-portal-backend

[DEFRA/cdp-portal-backend](https://github.com/DEFRA/cdp-portal-backend)

Run in stubbed mode

> Note you need to generate a random key for local testing using
> `ssh-keygen -t rsa -b 4096 -m PEM -f /tmp/mock.key -q -P '' && cat /tmp/mock.key | base64 -w0`
> See [launchSettings.json](https://github.com/DEFRA/cdp-portal-backend/blob/b9dc08a84ec557966d3e8900896cf676f427f286/Defra.Cdp.Backend.Api/Properties/launchSettings.json#L27)

```bash
dotnet run --project Defra.Cdp.Backend.Api --launch-profile Stubbed
```

The `Stubbed` launch profile is expected to match the LocalStack setup above. In particular, it sets:

```bash
LambdaEvents__TopicArn=arn:aws:sns:eu-west-2:000000000000:mono-lambda-trigger-topic
TenantResourceRequested__SlackChannel=cdp-localhost-slack
```

### Start cdp-self-service-ops

[DEFRA/cdp-self-service-ops](https://github.com/DEFRA/cdp-self-service-ops)

Override the following config items/environment variables:

```bash
export GITHUB_BASE_URL=http://localhost:3939
export OIDC_WELL_KNOWN_CONFIGURATION_URL=http://localhost:3939/63983fc2-cfff-45bb-8ec2-959e21062b9a/v2.0/.well-known/openid-configuration
```

(Note: the OIDC url can be replaced with any value as long as its the same across local services, in this example we've used a random UUID)

Override using `npm` scripts

```bash
GITHUB_BASE_URL=http://localhost:3939 OIDC_WELL_KNOWN_CONFIGURATION_URL=http://localhost:3939/63983fc2-cfff-45bb-8ec2-959e21062b9a/v2.0/.well-known/openid-configuration npm run dev
```

### Start cdp-user-service-backend

[DEFRA/cdp-user-service-backend](https://github.com/DEFRA/cdp-user-service-backend)

Override the following config items/environment variables:

```bash
export GITHUB_BASE_URL=http://localhost:3939
export OIDC_WELL_KNOWN_CONFIGURATION_URL=http://localhost:3939/63983fc2-cfff-45bb-8ec2-959e21062b9a/v2.0/.well-known/openid-configuration
export OIDC_AUDIENCE=63983fc2-cfff-45bb-8ec2-959e21062b9a
```

Override using `npm` scripts

```bash
GITHUB_BASE_URL=http://localhost:3939 OIDC_WELL_KNOWN_CONFIGURATION_URL=http://localhost:3939/63983fc2-cfff-45bb-8ec2-959e21062b9a/v2.0/.well-known/openid-configuration  OIDC_AUDIENCE=63983fc2-cfff-45bb-8ec2-959e21062b9a npm run dev
```

### Start cdp-portal-frontend

[DEFRA/cdp-portal-frontend](https://github.com/DEFRA/cdp-portal-frontend)

Override the following config items/environment variables:

```bash
export AZURE_CLIENT_SECRET=test_value
export GITHUB_BASE_URL=http://localhost:3939
export OIDC_WELL_KNOWN_CONFIGURATION_URL=http://localhost:3939/63983fc2-cfff-45bb-8ec2-959e21062b9a/v2.0/.well-known/openid-configuration
export AZURE_TENANT_ID=63983fc2-cfff-45bb-8ec2-959e21062b9a
export APP_BASE_URL=http://localhost:3000
```

Override using `npm` scripts

```bash
AZURE_CLIENT_SECRET=test_value GITHUB_BASE_URL=http://localhost:3939  OIDC_WELL_KNOWN_CONFIGURATION_URL=http://localhost:3939/63983fc2-cfff-45bb-8ec2-959e21062b9a/v2.0/.well-known/openid-configuration AZURE_TENANT_ID=63983fc2-cfff-45bb-8ec2-959e21062b9a APP_BASE_URL=http://localhost:3000 npm run dev
```

## Test Data

The base set of services is held in /config/mock-data.js. Adding or removing services to this list will result in them
being returned in the mock API calls.

### Stub Secrets

#### Add secret

Add to pending in portal backend.

```bash
curl -H "Content-Type: application/json" -d \
   '{"environment":"infra-dev", "service": "cdp-portal-frontend","secretKey":"SOME_KEY","action":"add_secret"}' \
   http://localhost:5094/secrets/register/pending
```

Then send the response the lambda would send to Portal Backend.

```bash
awslocal sqs send-message --queue-url \
  "http://localhost:4566/000000000000/secret_management_updates" \
  --region eu-west-2 --message-body \
  '{"source": "cdp-secret-manager-lambda", "statusCode": 200, "action": "add_secret", "body": {"add_secret": true, "secret": "cdp/services/cdp-portal-frontend",  "environment": "infra-dev", "secret_key": "SOME_KEY" }}'
```

#### Sync API Gateway-style endpoints

For sync flows used by portal-backend, stubs expose:

- `POST /secrets/add-key-value-pair`
- `POST /secrets/remove-key-value-pair`
- `GET /grafana/playgrounds/{service}`

Like the other stubs, these fake successful responses rather than calling real downstream systems.

#### Get all secret

Updates secret keys in portal backend.

`awslocal sqs send-message --queue-url "http://localhost:4566/000000000000/secret_management_updates" --region eu-west-2 --message-body '{"source": "cdp-secret-manager-lambda", "statusCode": 200, "action": "get_all_secret_keys", "body": {"environment": "infra-dev", "secretKeys": {"/cdp/services/cdp-portal-frontend": {"keys": ["TEST_KEY"],"lastChangedDate":"2024-07-01 10:05:15","createdDate":"2024-07-01 10:05:15"}}}}'`
