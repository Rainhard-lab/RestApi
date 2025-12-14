const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');

const prisma = new PrismaClient();

const hashPassword = (password) => bcrypt.hash(password, 10);

async function main() {
  console.log('Resetting data...');
  await prisma.taskLabel.deleteMany();
  await prisma.task.deleteMany();
  await prisma.label.deleteMany();
  await prisma.project.deleteMany();
  await prisma.user.deleteMany();

  console.log('Creating users...');
  const adminPassword = await hashPassword('AdminPass123!');
  const userPassword = await hashPassword('UserPass123!');

  const admin = await prisma.user.create({
    data: {
      name: 'Admin User',
      email: 'admin@example.com',
      password: adminPassword,
      role: 'ADMIN',
    },
  });

  const users = await prisma.$transaction(
    ['Jane Doe', 'John Smith', 'Dewi Lestari', 'Budi Santoso'].map((name, idx) =>
      prisma.user.create({
        data: {
          name,
          email: `user${idx + 1}@example.com`,
          password: userPassword,
          role: 'USER',
        },
      })
    )
  );

  console.log('Creating labels...');
  const labelData = [
    { name: 'Backend', color: 'blue', createdById: admin.id },
    { name: 'Frontend', color: 'green', createdById: admin.id },
    { name: 'Urgent', color: 'red', createdById: users[0].id },
    { name: 'Research', color: 'purple', createdById: users[1].id },
    { name: 'QA', color: 'orange', createdById: users[2].id },
  ];
  const labels = await prisma.$transaction(labelData.map((data) => prisma.label.create({ data })));

  console.log('Creating projects...');
  const projectData = [
    {
      name: 'Platform Revamp',
      description: 'Rebuild internal tools with new design system.',
      ownerId: admin.id,
    },
    {
      name: 'Mobile App Launch',
      description: 'Prepare MVP for Android and iOS.',
      ownerId: users[0].id,
    },
    {
      name: 'Automation Suite',
      description: 'Add E2E tests and performance checks.',
      ownerId: users[1].id,
    },
  ];
  const projects = await prisma.$transaction(
    projectData.map((data) => prisma.project.create({ data }))
  );

  console.log('Creating tasks...');
  const tasks = [
    {
      title: 'Set up CI/CD',
      description: 'Configure GitHub Actions for automated tests.',
      status: 'IN_PROGRESS',
      priority: 'HIGH',
      projectId: projects[0].id,
      createdById: admin.id,
      assigneeId: users[0].id,
      labels: [labels[0].id, labels[4].id],
      dueDate: new Date(),
    },
    {
      title: 'Create design tokens',
      description: 'Define color, spacing, and typography tokens.',
      status: 'TODO',
      priority: 'MEDIUM',
      projectId: projects[0].id,
      createdById: admin.id,
      assigneeId: users[1].id,
      labels: [labels[1].id],
    },
    {
      title: 'Implement push notifications',
      description: 'Add Firebase messaging integration.',
      status: 'IN_PROGRESS',
      priority: 'HIGH',
      projectId: projects[1].id,
      createdById: users[0].id,
      assigneeId: users[0].id,
      labels: [labels[2].id],
    },
    {
      title: 'User research interviews',
      description: 'Interview 5 beta testers.',
      status: 'TODO',
      priority: 'LOW',
      projectId: projects[1].id,
      createdById: users[0].id,
      assigneeId: users[2].id,
      labels: [labels[3].id],
    },
    {
      title: 'Add performance monitoring',
      description: 'Integrate basic RUM metrics.',
      status: 'DONE',
      priority: 'MEDIUM',
      projectId: projects[2].id,
      createdById: users[1].id,
      assigneeId: users[3].id,
      labels: [labels[4].id],
    },
    {
      title: 'Regression test suite',
      description: 'Cover critical paths before release.',
      status: 'TODO',
      priority: 'HIGH',
      projectId: projects[2].id,
      createdById: users[1].id,
      assigneeId: users[2].id,
      labels: [labels[4].id, labels[2].id],
    },
  ];

  for (const task of tasks) {
    await prisma.task.create({
      data: {
        title: task.title,
        description: task.description,
        status: task.status,
        priority: task.priority,
        dueDate: task.dueDate || null,
        projectId: task.projectId,
        createdById: task.createdById,
        assigneeId: task.assigneeId,
        labels: { create: task.labels.map((labelId) => ({ labelId })) },
      },
    });
  }

  console.log('Seed completed.');
}

main()
  .catch((e) => {
    console.error('Seed failed', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
