const playgrounds = {
  'cdp-portal-frontend': {
    dashboards: [
      {
        uid: 'd0d9cc1f-abef-44ca-be1a-ee503b737326',
        title: 'cdp-portal-frontend (custom)',
        version: 2,
        url: `/d/d0d9cc1f-abef-44ca-be1a-ee503b737326/cdp-portal-frontend-custom`,
        created: '2026-06-18T15:21:13Z',
        updated: '2026-06-18T15:27:02Z',
        promoted: false
      }
    ],
    alerts: [
      {
        uid: 'alert1',
        name: 'cdp-portal-frontend - custom alert',
        type: 'custom',
        annotations: {
          summary: 'Custom alert'
        },
        version: 1,
        promoted: false
      },
      {
        uid: 'alert2',
        name: 'cdp-portal-frontend - 5xx error percentage',
        type: 'custom',
        annotations: {
          summary:
            'Percentage of client error (HTTP 5xx) responses over total requests for fg-gas-backend, alerting when too many client requests fail.'
        },
        version: 3,
        promoted: false
      }
    ]
  },
  'tenant-backend': {
    dashboards: [
      {
        uid: 'aaaacccc-abef-44ca-be1a-ee503b737326',
        title: 'tenant-backend (custom)',
        version: 2,
        url: `/d/d0d9cc1f-abef-44ca-be1a-ee503b737326/cdp-portal-frontend-custom`,
        created: '2026-06-18T15:21:13Z',
        updated: '2026-06-18T15:27:02Z',
        promoted: false
      }
    ],
    alerts: [
      {
        uid: 'tenantalert1',
        name: 'tenant-backend - custom alert',
        type: 'custom',
        annotations: {
          summary: 'Custom alert'
        },
        version: 1,
        promoted: false
      },
      {
        uid: 'tenantalert2',
        name: 'tenant-backend - 5xx error percentage',
        type: 'custom',
        annotations: {
          summary:
            'Percentage of client error (HTTP 5xx) responses over total requests for fg-gas-backend, alerting when too many client requests fail.'
        },
        version: 3,
        promoted: false
      }
    ]
  }
}

function listPlaygrounds() {
  return structuredClone(playgrounds)
}

function findPlayground(service) {
  return structuredClone(playgrounds[service])
}

function promoteDashboard(service, uid) {
  return update(playgrounds[service]?.dashboards, uid, {
    updated: new Date().toISOString(),
    promoted: true
  })
}

function unpromoteDashboard(service, uid) {
  return update(playgrounds[service]?.dashboards, uid, {
    updated: new Date().toISOString(),
    promoted: false
  })
}

function promoteAlert(service, uid) {
  return update(playgrounds[service]?.alerts, uid, {
    updated: new Date().toISOString(),
    promoted: true
  })
}

function update(items, uid, changes) {
  const item = items?.find((i) => i.uid === uid)
  return item && structuredClone(Object.assign(item, changes))
}

export {
  listPlaygrounds,
  findPlayground,
  promoteDashboard,
  unpromoteDashboard,
  promoteAlert
}
