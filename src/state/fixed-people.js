const githubTeams = [
  {
    slug: 'cdp-platform',
    name: 'CDP Platform Team'
  },
  {
    slug: 'cdp-test-1',
    name: 'CDP Test 1 Team'
  },
  {
    slug: 'cdp-test-2',
    name: 'CDP Test 2 Team'
  },
  {
    slug: 'cdp-test-3',
    name: 'CDP Test 3 Team'
  },
  {
    slug: 'cdp-tenant-1',
    name: 'TenantTeam1'
  }
]

const githubUsers = [
  {
    login: 'cdp-foo-0911234',
    name: 'Foo Barr'
  },
  {
    login: 'cdp-bar-74629590',
    name: 'Bar Barrington'
  },
  {
    login: 'cdp-test-441241',
    name: 'Test Testing'
  }
]

const microsoftUsers = [
  {
    id: 'a21afdb4-2c53-4dbb-aefd-8b2b7518779f',
    displayName: 'A Stub',
    mail: 'a.stub@test.co'
  },
  {
    id: '37383549-5263-4056-b5f5-5348e50d24cb',
    displayName: 'Fake AAD User',
    mail: 'fake.add@test.co'
  },
  {
    id: '90552794-0613-4023-819a-512aa9d40000',
    displayName: 'Admin User',
    mail: 'admin.user@oidc.mock'
  },
  {
    id: 'dfa791eb-76b2-434c-ad1f-bb9dc1dd8b00',
    displayName: 'Non-Admin User',
    mail: 'non-admin.user@oidc.mock'
  }
]

const loginUsers = {
  admin: {
    username: 'Admin User',
    preferred_username: 'admin.user@oidc.mock',
    id: '90552794-0613-4023-819a-512aa9d40023',
    teams: ['aabe63e7-87ef-4beb-a596-c810631fc474']
  },
  nonAdmin: {
    username: 'Non-Admin User',
    email: 'nonadmin.user@oidc.mock',
    id: 'dfa791eb-76b2-434c-ad1f-bb9dc1dd8b48',
    teams: ['44c7fa74-40e7-470d-a18a-b78a60bbef8e']
  }
}

function listGithubTeams() {
  return structuredClone(githubTeams)
}

function listGithubUsers() {
  return structuredClone(githubUsers)
}

function listMicrosoftUsers() {
  return structuredClone(microsoftUsers)
}

function listLoginUsers() {
  return structuredClone(loginUsers)
}

export { listGithubTeams, listGithubUsers, listMicrosoftUsers, listLoginUsers }
