# Local setup

How to run the portal services against the stubs. To start the stubs, see the [README](../README.md#start).

## Floci, Redis and MongoDB

[Floci](https://floci.io) stands in for AWS (SQS, SNS, S3 and DynamoDB) on port 4566. It replaced LocalStack, so some names still say `localstack`.

Start all three from [cdp-portal-journey-tests](https://github.com/DEFRA/cdp-portal-journey-tests):

```bash
docker compose -f compose.common.yml -f compose.local.yml up -d localstack redis mongodb
```

On startup Floci runs `scripts/floci`, which creates all the queues, topics and buckets the portal needs.

## Start cdp-portal-backend

[DEFRA/cdp-portal-backend](https://github.com/DEFRA/cdp-portal-backend)

Run in stubbed mode

> Note you need to generate a random key for local testing using
> `ssh-keygen -t rsa -b 4096 -m PEM -f /tmp/mock.key -q -P '' && cat /tmp/mock.key | base64 -w0`
> See [launchSettings.json](https://github.com/DEFRA/cdp-portal-backend/blob/b9dc08a84ec557966d3e8900896cf676f427f286/Defra.Cdp.Backend.Api/Properties/launchSettings.json#L27)

```bash
dotnet run --project Defra.Cdp.Backend.Api --launch-profile Stubbed
```

The `Stubbed` launch profile is expected to match the Floci setup above. In particular, it sets:

```bash
LambdaEvents__TopicArn=arn:aws:sns:eu-west-2:000000000000:mono-lambda-trigger-topic
TenantResourceRequested__SlackChannel=cdp-localhost-slack
```

## Start cdp-self-service-ops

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

## Start cdp-user-service-backend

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

## Start cdp-portal-frontend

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
