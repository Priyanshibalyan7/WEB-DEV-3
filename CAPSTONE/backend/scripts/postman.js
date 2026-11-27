const B = '{{baseUrl}}';
const req = (name, method, path, body, auth = true, test) => ({
  name,
  event: test ? [{ listen: 'test', script: { type: 'text/javascript', exec: test } }] : undefined,
  request: {
    method, header: [{ key: 'Content-Type', value: 'application/json' }],
    auth: auth ? { type: 'bearer', bearer: [{ key: 'token', value: '{{accessToken}}', type: 'string' }] } : { type: 'noauth' },
    body: body ? { mode: 'raw', raw: JSON.stringify(body, null, 2) } : undefined,
    url: { raw: B + path, host: [B], path: path.split('?')[0].split('/').filter(Boolean), query: path.includes('?') ? path.split('?')[1].split('&').map((s) => ({ key: s.split('=')[0], value: s.split('=')[1] })) : undefined },
  },
});
const saveToken = ['const j = pm.response.json();', 'if (j.accessToken) pm.collectionVariables.set("accessToken", j.accessToken);', 'if (j.refreshToken) pm.collectionVariables.set("refreshToken", j.refreshToken);'];
const saveId = (v) => ['const j = pm.response.json();', `pm.collectionVariables.set("${v}", j._id || (j.project && j.project._id));`];
const dl = '2027-12-31';
const col = {
  info: { name: 'GigHub API', schema: 'https://schema.getpostman.com/json/collection/v2.1.0/collection.json' },
  variable: ['baseUrl:http://localhost:5000/api', 'accessToken:', 'refreshToken:', 'projectId:', 'proposalId:', 'freelancerId:'].map((s) => { const [key, ...v] = s.split(':'); return { key, value: v.join(':') }; }),
  item: [
    { name: 'Auth', item: [
      req('Register client', 'POST', '/auth/register', { name: 'Ann', email: 'ann@mail.com', password: 'secret1', role: 'client' }, false, saveToken),
      req('Register freelancer', 'POST', '/auth/register', { name: 'Raj', email: 'raj@mail.com', password: 'secret1', role: 'freelancer' }, false, saveToken),
      req('Login client (seed)', 'POST', '/auth/login', { email: 'client@gighub.test', password: 'Client@123' }, false, saveToken),
      req('Login freelancer (seed)', 'POST', '/auth/login', { email: 'free@gighub.test', password: 'Free@123' }, false, saveToken),
      req('Login admin (seed)', 'POST', '/auth/login', { email: 'admin@gighub.test', password: 'Admin@123' }, false, saveToken),
      req('Refresh token', 'POST', '/auth/refresh', { refreshToken: '{{refreshToken}}' }, false, saveToken),
      req('Me (protected)', 'GET', '/auth/me'),
      req('Admin check (RBAC)', 'GET', '/auth/admin-check'),
      req('Logout', 'POST', '/auth/logout'),
    ] },
    { name: 'Projects', item: [
      req('List / search / filter', 'GET', '/projects?q=api&skills=node&minBudget=100&page=1&limit=9', null, false),
      req('Create (client)', 'POST', '/projects', { title: 'Landing page', description: 'Need a landing page', budget: 200, skills: ['react'], deadline: dl }, true, saveId('projectId')),
      req('My projects', 'GET', '/projects/mine'),
      req('Get one', 'GET', '/projects/{{projectId}}', null, false),
      req('Update (client)', 'PUT', '/projects/{{projectId}}', { budget: 250 }),
      req('Mark complete (client)', 'PATCH', '/projects/{{projectId}}/complete'),
      req('Delete', 'DELETE', '/projects/{{projectId}}'),
    ] },
    { name: 'Proposals', item: [
      req('Submit (freelancer)', 'POST', '/projects/{{projectId}}/proposals', { coverLetter: 'I can do this.', bidAmount: 180, deliveryDays: 7 }, true, saveId('proposalId')),
      req('List for project (client)', 'GET', '/projects/{{projectId}}/proposals'),
      req('My proposals (freelancer)', 'GET', '/proposals/mine'),
      req('Accept (client)', 'PATCH', '/proposals/{{proposalId}}/accept'),
      req('Withdraw (freelancer)', 'DELETE', '/proposals/{{proposalId}}'),
    ] },
    { name: 'Reviews and Users', item: [
      req('Review (client)', 'POST', '/projects/{{projectId}}/review', { rating: 5, comment: 'Great work' }),
      req('Freelancer reviews', 'GET', '/freelancers/{{freelancerId}}/reviews', null, false),
      req('Freelancer directory', 'GET', '/freelancers?skill=react', null, false),
      req('Update profile', 'PUT', '/users/profile', { headline: 'MERN dev', skills: ['react', 'node'], hourlyRate: 20 }),
      req('Block user (admin)', 'PATCH', '/admin/users/{{freelancerId}}/block', { blocked: true }),
    ] },
    { name: 'Reports (aggregation)', item: [
      req('My earnings (freelancer)', 'GET', '/reports/my-earnings'),
      req('Top freelancers', 'GET', '/reports/top-freelancers', null, false),
      req('Client summary', 'GET', '/reports/client-summary'),
      req('Admin overview', 'GET', '/reports/admin-overview'),
    ] },
  ],
};
require('fs').writeFileSync(__dirname + '/../GigHub.postman_collection.json', JSON.stringify(col, null, 2));
