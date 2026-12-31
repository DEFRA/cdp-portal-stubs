# Testing by hand

## Slack notifications via mono-lambda

The `cdp-portal-backend` `Stubbed` launch profile publishes Slack notifications to the local mono-lambda SNS topic:

```bash
LambdaEvents__TopicArn=arn:aws:sns:eu-west-2:000000000000:mono-lambda-trigger-topic
TenantResourceRequested__SlackChannel=cdp-localhost-slack
```

`cdp-portal-stubs` reads that topic through the `monolambda` queue, which the [Floci setup](local-setup.md#floci-redis-and-mongodb) creates. Override the queue with `SQS_MONOLAMBDA`.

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

## Resource request failure

`generic-cdp-cli-workflow.yml` dispatches from portal can now simulate failure as well as success.

- Normal resource names follow the happy path and emit `resource-request-pr`.
- If any generated CDP CLI command contains `blowup` (for example, an S3 bucket name of `blowup`), stubs emit `resource-request-failed` instead.

This allows local end-to-end testing of both paths without changing code between runs.

## Secrets

### Add secret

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

### Sync API Gateway-style endpoints

For sync flows used by portal-backend, stubs expose:

- `POST /secrets/add-key-value-pair`
- `POST /secrets/remove-key-value-pair`
- `GET /grafana/playgrounds/{service}`

Like the other stubs, these fake successful responses rather than calling real downstream systems.

### Get all secret

Updates secret keys in portal backend.

`awslocal sqs send-message --queue-url "http://localhost:4566/000000000000/secret_management_updates" --region eu-west-2 --message-body '{"source": "cdp-secret-manager-lambda", "statusCode": 200, "action": "get_all_secret_keys", "body": {"environment": "infra-dev", "secretKeys": {"/cdp/services/cdp-portal-frontend": {"keys": ["TEST_KEY"],"lastChangedDate":"2024-07-01 10:05:15","createdDate":"2024-07-01 10:05:15"}}}}'`
