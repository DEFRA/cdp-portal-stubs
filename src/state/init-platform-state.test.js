import { initPlatformState } from '~/src/state/init-platform-state'
import { getPlatformState } from '~/src/state/platform'

describe('#init-platform-state', () => {
  beforeAll(() => {
    initPlatformState()
  })

  test('maps redis_enabled and mongo_enabled to tenant_config', () => {
    const { management } = getPlatformState()
    const frontend = management['cdp-portal-frontend'].tenant.tenant_config
    const backend = management['cdp-portal-backend'].tenant.tenant_config

    expect(frontend.redis).toBe(true)
    expect(frontend.mongo).toBe(false)
    expect(backend.redis).toBe(false)
    expect(backend.mongo).toBe(true)
  })
})
