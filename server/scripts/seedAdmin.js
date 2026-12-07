import bcrypt from 'bcryptjs';
import { connectDB, disconnectDB } from '../src/config/db.js';
import { User } from '../src/models/User.model.js';

const adminEmail = (process.env.SEED_ADMIN_EMAIL || 'admin@secureshare.local').toLowerCase().trim();
const adminPassword = process.env.SEED_ADMIN_PASSWORD || 'Admin@SecureShare1!';
const adminName = process.env.SEED_ADMIN_NAME || 'SecureShare Admin';

async function run() {
  await connectDB();

  let user = await User.findOne({ email: adminEmail });
  if (user) {
    user.role = 'admin';
    user.status = 'active';
    await user.save();
    console.log(`Promoted existing user "${adminEmail}" to admin.`);
  } else {
    const passwordHash = await bcrypt.hash(adminPassword, 12);
    user = await User.create({
      fullName: adminName,
      email: adminEmail,
      passwordHash,
      role: 'admin',
      department: 'Security Operations',
      status: 'active',
    });
    console.log(`Created admin user "${adminEmail}" (password: ${adminPassword}).`);
  }

  await disconnectDB();
}

run().catch(async (err) => {
  console.error('Failed to seed admin user:', err.message);
  await disconnectDB().catch(() => {});
  process.exit(1);
});
