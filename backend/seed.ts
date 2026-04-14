import bcrypt from 'bcryptjs';
import { db, newId } from './src/lib/db';

async function main() {
  const hash = (pw: string) => bcrypt.hash(pw, 10);

  const employees = [
    {
      employeeId: newId(),
      fullName: 'Alice Johnson',
      email: 'employee@fdm.com',
      passwordHash: await hash('password123'),
      role: 'EMPLOYEE' as const,
      costCentre: 'CC-001',
      createdAt: new Date().toISOString(),
    },
    {
      employeeId: newId(),
      fullName: 'Bob Smith',
      email: 'manager@fdm.com',
      passwordHash: await hash('password123'),
      role: 'LINE_MANAGER' as const,
      costCentre: 'CC-001',
      createdAt: new Date().toISOString(),
    },
    {
      employeeId: newId(),
      fullName: 'Carol White',
      email: 'finance@fdm.com',
      passwordHash: await hash('password123'),
      role: 'FINANCE_OFFICER' as const,
      costCentre: 'CC-FIN',
      createdAt: new Date().toISOString(),
    },
  ];

  for (const emp of employees) {
    const existing = db.employees.byEmail(emp.email);
    if (!existing) {
      db.employees.insert(emp);
      console.log(`  Created: ${emp.email}`);
    } else {
      console.log(`  Skipped (already exists): ${emp.email}`);
    }
  }

  console.log('\nDemo accounts (password: password123)');
  console.log('  Employee:        employee@fdm.com');
  console.log('  Line Manager:    manager@fdm.com');
  console.log('  Finance Officer: finance@fdm.com');
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
