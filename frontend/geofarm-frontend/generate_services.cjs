const fs = require('fs');
const path = require('path');

const services = [
  'authService',
  'farmerService',
  'parcelService',
  'soilService',
  'weatherService',
  'cropService',
  'seasonService',
  'yieldService',
  'irrigationService',
  'pestService',
  'diseaseService',
  'inputService',
  'marketService',
  'priceService',
  'schemeService',
  'recommendationService',
  'disasterService',
  'reportService'
];

const basePath = path.join(__dirname, 'src', 'services');

if (!fs.existsSync(basePath)) {
  fs.mkdirSync(basePath, { recursive: true });
}

services.forEach(service => {
  const entityName = service.replace('Service', '');
  const content = `import api from './api';

export const ${service} = {
  getAll: async () => {
    // TODO: Connect to real backend
    // return (await api.get('/${entityName}s')).data;
    return [];
  },
  getById: async (id) => {
    // TODO: Connect to real backend
    // return (await api.get(\`/${entityName}s/\${id}\`)).data;
    return null;
  },
  create: async (data) => {
    // TODO: Connect to real backend
    // return (await api.post('/${entityName}s', data)).data;
    return data;
  },
  update: async (id, data) => {
    // TODO: Connect to real backend
    // return (await api.put(\`/${entityName}s/\${id}\`, data)).data;
    return data;
  },
  delete: async (id) => {
    // TODO: Connect to real backend
    // await api.delete(\`/${entityName}s/\${id}\`);
    return true;
  }
};
`;
  fs.writeFileSync(path.join(basePath, `${service}.js`), content);
});

console.log('Services generated successfully.');
