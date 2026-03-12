import sequelize from './config/database.js';
import Candidate from './models/Candidate.js';
import Role from './models/Role.js';
import Application from './models/Application.js';
import AuditLog from './models/AuditLog.js';

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const seedRoles = async () => {
  await sequelize.sync({ force: true });
  console.log('Database synced.');

  const rolesDir = path.join(__dirname, '../roles');
  const roleFiles = fs.readdirSync(rolesDir).filter(file => file.endsWith('.json'));
  
  const roles = roleFiles.map(file => {
    return JSON.parse(fs.readFileSync(path.join(rolesDir, file), 'utf-8'));
  });

  await Role.bulkCreate(roles);
  console.log(`Seeded ${roles.length} roles from JSON files.`);
  process.exit(0);
};

seedRoles().catch((err) => {
  console.error('Seeding failed:', err);
  process.exit(1);
});
