const express = require('express')
const cors = require('cors')
const { clients: seedClients, users: seedUsers, maintenances: seedMaintenances } = require('./data')

// In-memory store
let clients = JSON.parse(JSON.stringify(seedClients))
let users = JSON.parse(JSON.stringify(seedUsers))
let maintenances = JSON.parse(JSON.stringify(seedMaintenances))

function paginate(array, page, pageSize) {
  if (!page || !pageSize) return { data: array, numItems: array.length, currentPage: 1, totalPages: 1 }
  const p = parseInt(page)
  const ps = parseInt(pageSize)
  const start = (p - 1) * ps
  return {
    data: array.slice(start, start + ps),
    numItems: array.length,
    currentPage: p,
    totalPages: Math.ceil(array.length / ps),
  }
}

function enrichClient(c) {
  return {
    ...c,
    headquarters: c.headquarters.map(hq => ({
      ...hq,
      Client: { businessName: c.businessName, nit: c.nit, address: c.address, email: c.email, phone: c.phone, city: c.city, contact: c.contact, user_app: [] },
      locations: c.locations.filter(l => l.headquarterId === hq.id),
    })),
    locations: c.locations.map(loc => {
      const hq = c.headquarters.find(h => h.id === loc.headquarterId) || {}
      return {
        ...loc,
        headquarter: {
          headName: hq.headName, address: hq.address, email: hq.email, phone: hq.phone,
          isPrincipal: hq.isPrincipal, clientId: c.id,
          Client: { businessName: c.businessName, nit: c.nit, address: c.address, email: c.email, phone: c.phone, city: c.city, contact: c.contact, user_app: [] },
        },
        client: { businessName: c.businessName, nit: c.nit, address: c.address, email: c.email, phone: c.phone, city: c.city, contact: c.contact, user_app: [] },
        equipments: c.equipments.filter(e => e.locationId === loc.id),
      }
    }),
    equipments: c.equipments.map(eq => {
      const loc = c.locations.find(l => l.id === eq.locationId) || {}
      const hq = c.headquarters.find(h => h.id === loc.headquarterId) || {}
      return {
        ...eq,
        location: { id: loc.id, locationName: loc.locationName },
        headquarter: { id: hq.id, headName: hq.headName },
        client: { id: c.id, businessName: c.businessName, user_app: [] },
      }
    }),
  }
}

// ─── AUTH SERVICE (port 3001) ────────────────────────────────────────────────
const auth = express()
auth.use(cors())
auth.use(express.json())

const mockUser = {
  id: 'user-1',
  numIdent: '123',
  firstName: 'Admin',
  lastName: 'Mock',
  userName: 'admin',
  image: '',
  email: 'admin@frost.com',
  phone: '3001234567',
  status: true,
  clientId: null,
  roleId: 'role-1',
  identId: 'ident-1',
  Identification: { name: 'Cédula de Ciudadanía' },
  Role: { role: 'Admin' },
  createdAt: '2024-01-01T00:00:00.000Z',
}

auth.post('/auth/login', (req, res) => {
  const { numIdent, password } = req.body
  if (numIdent === '123' && password === '123') {
    return res.json({ msg: 'Login exitoso', token: 'mock-token-123', success: true, user: mockUser })
  }
  return res.status(400).json({ success: false, msg: 'Usuario o contraseña incorrectos' })
})

auth.get('/user/get-users', (req, res) => {
  const { data, numItems, currentPage, totalPages } = paginate(users, req.query.page, req.query.pageSize)
  res.json({ users: data, numItems, currentPage, totalPages })
})

auth.get('/user/get-user/:id', (req, res) => {
  const u = users.find(u => u.id === req.params.id) || users[0]
  res.json({ findUser: u })
})

auth.get('/role/get-roles', (_req, res) =>
  res.json({ roles: [{ id: 'role-1', role: 'Admin' }, { id: 'role-2', role: 'Tecnico' }], success: true })
)

auth.get('/identification/get-identifications', (_req, res) =>
  res.json({
    identifications: [
      { id: 'ident-1', name: 'Cédula de Ciudadanía' },
      { id: 'ident-2', name: 'Pasaporte' },
      { id: 'ident-3', name: 'NIT' },
    ],
    success: true,
  })
)

auth.post('/auth/register', (_req, res) => res.json({ success: true, msg: 'Usuario creado' }))
auth.patch('/user/update-user', (_req, res) => res.json({ success: true, msg: 'Usuario actualizado' }))
auth.delete('/user/delete-user', (_req, res) => res.json({ success: true }))
auth.patch('/password/update-password', (_req, res) => res.json({ success: true }))
auth.post('/password/create', (_req, res) => res.json({ success: true }))
auth.post('/user/upload-avatar-user', (_req, res) => res.json({ success: true, image: '' }))

auth.listen(3001, () => console.log('✓ AUTH  → http://localhost:3001'))

// ─── CORE SERVICE (port 3002) ────────────────────────────────────────────────
const core = express()
core.use(cors())
core.use(express.json())

// ── Clients ──────────────────────────────────────────────────────────────────
core.get('/client/get-clients', (req, res) => {
  const enriched = clients.map(enrichClient)
  const { data, numItems, currentPage, totalPages } = paginate(enriched, req.query.page, req.query.pageSize)
  res.json({ clients: data, numItems, currentPage, totalPages })
})

core.get('/client/get-client/:id', (req, res) => {
  const c = clients.find(c => c.id === req.params.id)
  if (!c) return res.status(404).json({ success: false })
  res.json({ client: enrichClient(c), success: true })
})

core.post('/client/create-client/', (req, res) => {
  const newClient = { id: `client-${Date.now()}`, ...req.body, headquarters: [], locations: [], equipments: [], user_app: [], createdAt: new Date().toISOString() }
  clients.push(newClient)
  res.json({ success: true, msg: 'Cliente creado', client: newClient })
})

core.patch('/client/update-client', (req, res) => {
  const idx = clients.findIndex(c => c.id === req.body.id)
  if (idx !== -1) clients[idx] = { ...clients[idx], ...req.body }
  res.json({ success: true, msg: 'Cliente actualizado' })
})

core.delete('/client/delete-client/:id', (req, res) => {
  clients = clients.filter(c => c.id !== req.params.id)
  res.json({ success: true })
})

// ── Headquarters ─────────────────────────────────────────────────────────────
function allHeadquarters() {
  return clients.flatMap(c => c.headquarters.map(hq => ({
    ...hq,
    Client: { businessName: c.businessName, nit: c.nit, address: c.address, email: c.email, phone: c.phone, city: c.city, contact: c.contact, user_app: [] },
    locations: c.locations.filter(l => l.headquarterId === hq.id),
  })))
}

core.get('/headquarter/get-headquarters', (req, res) => {
  const all = allHeadquarters()
  const { data, numItems, currentPage, totalPages } = paginate(all, req.query.page, req.query.pageSize)
  res.json({ headquarters: data, numItems, currentPage, totalPages })
})

core.get('/headquarter/get-headquarter-client/:id', (req, res) => {
  const c = clients.find(c => c.id === req.params.id)
  res.json({ headquarters: c ? c.headquarters : [], success: true })
})

core.post('/headquarter/create-headquarter/', (req, res) => {
  const c = clients.find(c => c.id === req.body.clientId)
  const newHq = { id: `hq-${Date.now()}`, ...req.body, status: 'active', createdAt: new Date().toISOString() }
  if (c) c.headquarters.push(newHq)
  res.json({ success: true, headquarter: newHq })
})

core.patch('/headquarter/update-headquarter/:id', (req, res) => {
  clients.forEach(c => {
    const idx = c.headquarters.findIndex(h => h.id === req.params.id)
    if (idx !== -1) c.headquarters[idx] = { ...c.headquarters[idx], ...req.body }
  })
  res.json({ success: true })
})

core.delete('/headquarter/delete-headquarter/:id', (req, res) => {
  clients.forEach(c => { c.headquarters = c.headquarters.filter(h => h.id !== req.params.id) })
  res.json({ success: true })
})

// ── Locations ─────────────────────────────────────────────────────────────────
function allLocations() {
  return clients.flatMap(c => c.locations.map(loc => {
    const hq = c.headquarters.find(h => h.id === loc.headquarterId) || {}
    return {
      ...loc,
      headquarter: { headName: hq.headName, address: hq.address, email: hq.email, phone: hq.phone, isPrincipal: hq.isPrincipal, clientId: c.id,
        Client: { businessName: c.businessName, nit: c.nit, address: c.address, email: c.email, phone: c.phone, city: c.city, contact: c.contact, user_app: [] } },
      client: { businessName: c.businessName, nit: c.nit, address: c.address, email: c.email, phone: c.phone, city: c.city, contact: c.contact, user_app: [] },
      equipments: c.equipments.filter(e => e.locationId === loc.id),
    }
  }))
}

core.get('/location/get-all-locations', (req, res) => {
  const all = allLocations()
  const { data, numItems, currentPage, totalPages } = paginate(all, req.query.page, req.query.pageSize)
  res.json({ locations: data, numItems, currentPage, totalPages })
})

core.get('/location/get-one-location/:id', (req, res) => {
  const loc = allLocations().find(l => l.id === req.params.id)
  if (!loc) return res.status(404).json({ success: false })
  res.json({ location: loc, success: true })
})

core.get('/v1/location/get-locations-headquarter/:id', (req, res) => {
  const locs = allLocations().filter(l => l.headquarterId === req.params.id)
  res.json({ locations: locs, success: true })
})

core.post('/location/create-location/', (req, res) => {
  const c = clients.find(c => c.headquarters.some(h => h.id === req.body.headquarterId))
  const newLoc = { id: `loc-${Date.now()}`, registro: 1, ...req.body, createdAt: new Date().toISOString() }
  if (c) c.locations.push(newLoc)
  res.json({ success: true, location: newLoc })
})

core.patch('/location/update-location/', (req, res) => {
  clients.forEach(c => {
    const idx = c.locations.findIndex(l => l.id === req.body.id)
    if (idx !== -1) c.locations[idx] = { ...c.locations[idx], ...req.body }
  })
  res.json({ success: true })
})

core.delete('/location/delete-location/:id', (req, res) => {
  clients.forEach(c => { c.locations = c.locations.filter(l => l.id !== req.params.id) })
  res.json({ success: true })
})

// ── Equipments ────────────────────────────────────────────────────────────────
function allEquipments() {
  return clients.flatMap(c => c.equipments.map(eq => {
    const loc = c.locations.find(l => l.id === eq.locationId) || {}
    const hq = c.headquarters.find(h => h.id === loc.headquarterId) || {}
    return { ...eq,
      location: { id: loc.id, locationName: loc.locationName },
      headquarter: { id: hq.id, headName: hq.headName },
      client: { id: c.id, businessName: c.businessName, user_app: [] },
    }
  }))
}

core.get('/equipment/get-all-equipments/', (req, res) => {
  const all = allEquipments()
  const { data, numItems, currentPage, totalPages } = paginate(all, req.query.page, req.query.pageSize)
  res.json({ equipments: data, numItems, currentPage, totalPages })
})

core.get('/equipment/get-equipment/:id', (req, res) => {
  const eq = allEquipments().find(e => e.id === req.params.id)
  if (!eq) return res.status(404).json({ success: false })
  res.json({ equipment: eq, success: true })
})

core.get('/equipment/get-all-equipments-location/:id', (req, res) => {
  const eqs = allEquipments().filter(e => e.locationId === req.params.id)
  res.json({ equipments: eqs, success: true })
})

core.post('/equipment/create-equipment/', (req, res) => {
  const c = clients.find(c => c.locations.some(l => l.id === req.body.locationId))
  const newEq = { id: `eq-${Date.now()}`, ...req.body, image: '', createdAt: new Date().toISOString() }
  if (c) c.equipments.push(newEq)
  res.json({ success: true, msg: 'Equipo creado', equipment: newEq })
})

core.patch('/equipment/update-equipment/:id', (req, res) => {
  clients.forEach(c => {
    const idx = c.equipments.findIndex(e => e.id === req.params.id)
    if (idx !== -1) c.equipments[idx] = { ...c.equipments[idx], ...req.body }
  })
  res.json({ success: true, msg: 'Equipo actualizado' })
})

core.delete('/equipment/delete-equipment/:id', (req, res) => {
  clients.forEach(c => { c.equipments = c.equipments.filter(e => e.id !== req.params.id) })
  res.json({ success: true })
})

// ── Maintenances ─────────────────────────────────────────────────────────────
core.get('/maintenance/get-maintenances', (req, res) => {
  let result = [...maintenances]
  const { name, order, date } = req.query
  if (name) result = result.filter(m => m.client.businessName.toLowerCase().includes(name.toLowerCase()))
  if (order) result = result.filter(m => m.id === parseInt(order))
  if (date) result = result.filter(m => m.service_date === date)
  const { data, numItems, currentPage, totalPages } = paginate(result, req.query.page, req.query.pageSize)
  res.json({ maintenances: data, numItems, currentPage, totalPages })
})

core.get('/maintenance/detail-main/:id', (req, res) => {
  const m = maintenances.find(m => m.id === parseInt(req.params.id))
  if (!m) return res.status(404).json({ succes: false })
  res.json({ maintenance: { ...m, Equipment: m.equipment }, succes: true })
})

core.get('/maintenance/get-maint-tech/:id', (req, res) => {
  res.json({ maintenances: maintenances.filter(m => m.tech.techId === req.params.id) })
})

core.get('/maintenance/get-main-client/:id', (req, res) => {
  res.json({ maintenances: maintenances.filter(m => m.customerId === req.params.id) })
})

core.get('/maintenance/get-main-equipment/:id', (req, res) => {
  res.json({ maintenances: maintenances.filter(m => m.equipmentId === req.params.id) })
})

core.post('/maintenance/create-maintenance/', (req, res) => {
  const newId = Math.max(...maintenances.map(m => m.id), 0) + 1
  const newM = { id: newId, ...req.body, delete: false, createdAt: new Date().toISOString() }
  maintenances.push(newM)
  res.json({ success: true, maintenance: newM })
})

core.patch('/maintenance/update-main/:id', (req, res) => {
  const idx = maintenances.findIndex(m => m.id === parseInt(req.params.id))
  if (idx !== -1) maintenances[idx] = { ...maintenances[idx], ...req.body }
  res.json({ success: true, maintenance: maintenances[idx] })
})

core.delete('/maintenance/delete-main/:id', (req, res) => {
  maintenances = maintenances.filter(m => m.id !== parseInt(req.params.id))
  res.json({ success: true })
})

// ── Images stubs ──────────────────────────────────────────────────────────────
core.post('/image/upload-image/', (_req, res) => res.json({ success: true, image: '' }))
core.post('/image/upload-image-equip/', (_req, res) => res.json({ success: true, image: '' }))

core.listen(3002, () => console.log('✓ CORE  → http://localhost:3002'))
