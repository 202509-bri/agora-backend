import bcrypt from 'bcryptjs';
import { connectDB } from '../config/db.js';
import { User } from '../models/User.js';

async function seedAdmin() {
  await connectDB();

  const adminUsername = (process.env.ADMIN_USERNAME || 'admin_cbtis122').trim();
  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@cbtis122.edu.mx').trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || 'Admin1234!';

  const passwordHash = await bcrypt.hash(adminPassword, 10);

  const existente = await User.findOne({ correo: adminEmail });
  if (existente) {
    existente.username = adminUsername;
    existente.nombre = 'Administrador';
    existente.apellido = 'CBTIS 122';
    existente.contraseña = passwordHash;
    existente.role = 'ADMIN';
    existente.rol = 'administrador';
    existente.estado = 'activo';
    existente.isActive = true;
    existente.deletedAt = null;
    await existente.save();
    console.log(`Administrador actualizado: ${adminEmail}`);
  } else {
    await User.create({
      username: adminUsername,
      nombre: 'Administrador',
      apellido: 'CBTIS 122',
      correo: adminEmail,
      contraseña: passwordHash,
      matricula: 'ADMIN-CBTIS122',
      telefono: '6140000000',
      role: 'ADMIN',
      rol: 'administrador',
      estado: 'activo',
      isActive: true,
      deletedAt: null,
    });
    console.log(`Administrador creado: ${adminEmail}`);
  }

  process.exit(0);
}

seedAdmin().catch((err) => {
  console.error('Error en seed:admin:', err);
  process.exit(1);
});
