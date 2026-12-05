const bcrypt = require('bcryptjs');
const { db, User, Project, Task } = require('./setup');

const PASSWORD = 'password123';

const USERS = [
    { name: 'John Employee', email: 'john@company.com', role: 'employee' },
    { name: 'Sarah Manager', email: 'sarah@company.com', role: 'manager' },
    { name: 'Mike Admin', email: 'mike@company.com', role: 'admin' }
];

async function seed() {
    try {
        await db.sync({ force: true });
        console.log('Database reset successfully.');

        const password = await bcrypt.hash(PASSWORD, 10);
        const [john, sarah, mike] = await User.bulkCreate(
            USERS.map((u) => ({ ...u, password }))
        );

        const [website, mobile, migration] = await Project.bulkCreate([
            {
                name: 'Website Redesign',
                description: 'Complete overhaul of company website',
                managerId: sarah.id,
                status: 'active'
            },
            {
                name: 'Mobile App Development',
                description: 'New mobile app for customers',
                managerId: sarah.id,
                status: 'active'
            },
            {
                name: 'Database Migration',
                description: 'Migrate legacy database to new system',
                managerId: mike.id,
                status: 'planning'
            }
        ]);

        await Task.bulkCreate([
            {
                title: 'Design homepage mockup',
                description: 'Create wireframes and mockups for new homepage',
                projectId: website.id,
                assignedUserId: john.id,
                status: 'in-progress',
                priority: 'high'
            },
            {
                title: 'Set up development environment',
                description: 'Configure local development setup',
                projectId: mobile.id,
                assignedUserId: john.id,
                status: 'completed',
                priority: 'medium'
            },
            {
                title: 'Review database schema',
                description: 'Analyze current database structure',
                projectId: migration.id,
                assignedUserId: sarah.id,
                status: 'pending',
                priority: 'high'
            }
        ]);

        console.log('Database seeded successfully!');
        USERS.forEach((u) => console.log(`- ${u.email} (${u.role})`));
        console.log(`All passwords: ${PASSWORD}`);
    } catch (error) {
        console.error('Error seeding database:', error);
    } finally {
        await db.close();
    }
}

seed();