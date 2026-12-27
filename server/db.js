import 'dotenv/config';
import crypto from 'node:crypto';
import mysql from 'mysql2/promise';

const DB_HOST = process.env.DB_HOST || '127.0.0.1';
const DB_PORT = Number(process.env.DB_PORT || 3306);
const DB_USER = process.env.DB_USER || 'root';
const DB_PASSWORD = process.env.DB_PASSWORD ?? '';
const DB_NAME = process.env.DB_NAME || 'nandra_gallery';

export const pool = mysql.createPool({
  host: DB_HOST,
  port: DB_PORT,
  user: DB_USER,
  password: DB_PASSWORD,
  database: DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
});

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password, storedHash) {
  const [salt, keyHex] = String(storedHash || '').split(':');
  if (!salt || !keyHex) return false;
  const keyBuffer = Buffer.from(keyHex, 'hex');
  const derived = crypto.scryptSync(password, salt, 64);
  if (keyBuffer.length !== derived.length) return false;
  return crypto.timingSafeEqual(keyBuffer, derived);
}

const SEED_ARTWORKS = [
  {
    id: 'ART-001',
    title: 'The Quiet Garden',
    category: 'Illustration',
    price: 12,
    availability: 'Available',
    status: 'Published',
    featured: 1,
    description:
      'Lorem ipsum elit scelerisque gravida non erat justo proin lacus metus dui nec auctor facilisis vitae turpis nulla turpis vulputate commodo est convallis gravida posuere lacus lectus purus venenatis enim.',
    image_url: '/artworks/art-europeana-roses.png',
    created_at: '2025-06-12 14:30:00',
    updated_at: '2025-06-12 14:30:00',
  },
  {
    id: 'ART-002',
    title: 'A Study in Light',
    category: 'Painting',
    price: 18,
    availability: 'Available',
    status: 'Published',
    featured: 1,
    description:
      'An atmospheric interior study exploring quiet architectural symmetry, soft afternoon reflections, and vintage gallery warmth.',
    image_url: '/artworks/art-nga-interior.png',
    created_at: '2025-06-10 09:15:00',
    updated_at: '2025-06-10 09:15:00',
  },
  {
    id: 'ART-003',
    title: 'Summer Reverie',
    category: 'Digital Art',
    price: 15,
    availability: 'Available',
    status: 'Published',
    featured: 1,
    description:
      'Warm sunlit streetscape capturing nostalgic mid-century storefronts and vibrant coastal light.',
    image_url: '/artworks/art-bpl-street.png',
    created_at: '2025-06-08 16:45:00',
    updated_at: '2025-06-08 16:45:00',
  },
  {
    id: 'ART-004',
    title: 'Botanical Notes',
    category: 'Illustration',
    price: 4,
    availability: 'Available',
    status: 'Published',
    featured: 1,
    description:
      'Lorem ipsum elit scelerisque gravida non erat justo proin lacus metus dui nec auctor facilisis vitae turpis nulla turpis vulputate commodo est convallis gravida posuere lacus lectus purus venenatis enim.',
    image_url: '/artworks/art-bpl-birds.png',
    created_at: '2025-06-05 11:20:00',
    updated_at: '2025-06-05 11:20:00',
  },
  {
    id: 'ART-005',
    title: 'A Distant Place',
    category: 'Painting',
    price: 24,
    availability: 'Available',
    status: 'Published',
    featured: 1,
    description:
      'Rich chiaroscuro floral composition painted against a deep obsidian backdrop with delicate botanical detail.',
    image_url: '/artworks/art-europeana-dark.png',
    created_at: '2025-06-02 13:10:00',
    updated_at: '2025-06-02 13:10:00',
  },
  {
    id: 'ART-006',
    title: 'The Gilded Hour',
    category: 'Mixed Media',
    price: 19,
    availability: 'Closed',
    status: 'Draft',
    featured: 1,
    description:
      'Expressive mixed-media bouquet study pairing vivid cobalt and vermilion strokes with textured paper grain.',
    image_url: '/artworks/art-mcgill.png',
    created_at: '2025-05-29 10:05:00',
    updated_at: '2025-05-29 10:05:00',
  },
  {
    id: 'ART-007',
    title: 'Quiet Solitude',
    category: 'Illustration',
    price: 14,
    availability: 'Available',
    status: 'Published',
    featured: 1,
    description:
      'Minimalist ink and wash figure seated beneath leafy boughs, balancing crisp patternwork and calm negative space.',
    image_url: '/artworks/art-smithsonian.png',
    created_at: '2025-05-25 15:20:00',
    updated_at: '2025-05-25 15:20:00',
  },
  {
    id: 'ART-008',
    title: 'Crimson Seraph',
    category: 'Printmaking',
    price: 22,
    availability: 'Available',
    status: 'Published',
    featured: 0,
    description:
      'Fine-line crimson relief etching radiating delicate geometric wings and classical figurative linework.',
    image_url: '/artworks/art-british-library.png',
    created_at: '2025-05-20 11:00:00',
    updated_at: '2025-05-20 11:00:00',
  },
];

const SEED_CONTACT = {
  id: 1,
  whatsapp_number: '+62 812-2523-1581',
  instagram_url: 'https://instagram.com/genmushinra',
  instagram_handle: '@/genmushinra',
  x_url: 'https://x.com/genmushinra',
  about_us:
    "Hi! I'm Genmu, a specialist in cartoon and anime illustration for idol projects. I create idol fanart for fan projects, idol birthdays, freebies, and personal artwork. Let's make special artwork for you and your idol!",
};

export async function ensureDatabaseReady() {
  const bootstrapConn = await mysql.createConnection({
    host: DB_HOST,
    port: DB_PORT,
    user: DB_USER,
    password: DB_PASSWORD,
  });

  await bootstrapConn.query(
    `CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
  );
  await bootstrapConn.end();

  await pool.query(`
    CREATE TABLE IF NOT EXISTS artworks (
      id VARCHAR(32) PRIMARY KEY,
      title VARCHAR(255) NOT NULL,
      category VARCHAR(100) NOT NULL,
      price DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
      availability ENUM('Available', 'Closed') NOT NULL DEFAULT 'Available',
      status ENUM('Published', 'Draft') NOT NULL DEFAULT 'Draft',
      featured TINYINT(1) NOT NULL DEFAULT 0,
      description TEXT NOT NULL,
      image_url TEXT NOT NULL,
      updated_by VARCHAR(100) NOT NULL DEFAULT 'Admin',
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS contact_settings (
      id INT PRIMARY KEY,
      whatsapp_number VARCHAR(50) NOT NULL DEFAULT '',
      instagram_url VARCHAR(255) NOT NULL DEFAULT '',
      instagram_handle VARCHAR(100) NOT NULL DEFAULT '@instagram',
      x_url VARCHAR(255) NOT NULL DEFAULT '',
      about_us TEXT NOT NULL,
      updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS admins (
      id INT AUTO_INCREMENT PRIMARY KEY,
      username VARCHAR(100) NOT NULL UNIQUE,
      password_hash VARCHAR(255) NOT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    )
  `);

  const [[{ count: artCount }]] = await pool.query('SELECT COUNT(*) AS count FROM artworks');
  if (artCount === 0) {
    for (const item of SEED_ARTWORKS) {
      await pool.query(
        `INSERT INTO artworks
          (id, title, category, price, availability, status, featured, description, image_url, updated_by, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'Admin', ?, ?)`,
        [
          item.id,
          item.title,
          item.category,
          item.price,
          item.availability,
          item.status,
          item.featured,
          item.description,
          item.image_url,
          item.created_at,
          item.updated_at,
        ]
      );
    }
  }

  const [[{ count: contactCount }]] = await pool.query(
    'SELECT COUNT(*) AS count FROM contact_settings'
  );
  if (contactCount === 0) {
    await pool.query(
      `INSERT INTO contact_settings
        (id, whatsapp_number, instagram_url, instagram_handle, x_url, about_us)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        SEED_CONTACT.id,
        SEED_CONTACT.whatsapp_number,
        SEED_CONTACT.instagram_url,
        SEED_CONTACT.instagram_handle,
        SEED_CONTACT.x_url,
        SEED_CONTACT.about_us,
      ]
    );
  }

  await pool.query(
    `UPDATE contact_settings
     SET whatsapp_number = IF(whatsapp_number = '081234567890', ?, whatsapp_number),
         instagram_url = IF(instagram_url = 'https://instagram.com/urname', ?, instagram_url),
         instagram_handle = IF(instagram_handle = '@instagram', ?, instagram_handle),
         x_url = IF(x_url = 'https://x.com/urname', ?, x_url),
         about_us = IF(about_us LIKE 'Lorem ipsum vestibulum sit leo nisl amet scelerisque%', ?, about_us)
     WHERE id = ?`,
    [
      SEED_CONTACT.whatsapp_number,
      SEED_CONTACT.instagram_url,
      SEED_CONTACT.instagram_handle,
      SEED_CONTACT.x_url,
      SEED_CONTACT.about_us,
      SEED_CONTACT.id,
    ]
  );

  const [[{ count: adminCount }]] = await pool.query('SELECT COUNT(*) AS count FROM admins');
  if (adminCount === 0) {
    const defaultUsername = process.env.ADMIN_USERNAME || 'admin';
    const defaultPassword = process.env.ADMIN_PASSWORD || 'admin123';
    await pool.query('INSERT INTO admins (username, password_hash) VALUES (?, ?)', [
      defaultUsername,
      hashPassword(defaultPassword),
    ]);
  }
}
