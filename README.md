# 🎓 BimbelCerdas - Platform Pendaftaran Tentor Profesional

[![React](https://img.shields.io/badge/React-18.3.1-blue.svg)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.5.3-blue.svg)](https://www.typescriptlang.org/)
[![Express](https://img.shields.io/badge/Express-4.19.2-black.svg)](https://expressjs.com/)
[![SQLite](https://img.shields.io/badge/SQLite-5.1.7-blue.svg)](https://www.sqlite.org/)
[![Vite](https://img.shields.io/badge/Vite-5.4.8-646CFF.svg)](https://vitejs.dev/)

> Platform modern untuk pendaftaran tentor profesional dengan sistem manajemen admin yang lengkap. Dibangun dengan teknologi terkini untuk pengalaman pengguna yang optimal.

## ✨ Fitur Utama

### 👨‍🎓 **Untuk Calon Tentor**
- **Form Pendaftaran Lengkap**: Isi data pribadi, domisili, bidang keahlian, dan pengalaman mengajar
- **Validasi Real-time**: Sistem validasi canggih untuk memastikan data akurat
- **Konfirmasi Instan**: Notifikasi sukses setelah pendaftaran berhasil
- **Responsive Design**: Tampilan optimal di desktop dan mobile

### 👨‍💼 **Panel Admin**
- **Dashboard Komprehensif**: Kelola semua aspek website dari satu tempat
- **Manajemen Konten**: Edit hero, benefits, testimonials, dan footer
- **Data Registrasi**: Lihat dan kelola data pendaftaran tentor
- **Export Excel**: Unduh data registrasi dalam format spreadsheet
- **Autentikasi Aman**: Sistem login dengan session management

### 🎨 **Fitur Website**
- **Landing Page Modern**: Desain menarik dengan animasi smooth
- **Multi-section Layout**: Hero, Benefits, Teaching Fields, Testimonials, Footer
- **Drag & Drop**: Fitur upload gambar dan reorder testimonials
- **WhatsApp Integration**: Tombol chat admin terintegrasi

## 🛠️ Teknologi yang Digunakan

### **Frontend**
- **React 18** - Library UI modern dengan hooks dan concurrent features
- **TypeScript** - Type safety untuk kode yang lebih robust
- **Vite** - Build tool ultra-cepat dengan HMR
- **Tailwind CSS** - Utility-first CSS framework
- **Lucide React** - Icon library yang konsisten
- **XLSX** - Library untuk export data ke Excel

### **Backend**
- **Node.js + Express** - Server runtime dan web framework
- **SQLite** - Database file-based yang ringan
- **bcryptjs** - Hashing password untuk keamanan
- **express-session** - Session management
- **CORS** - Cross-origin resource sharing
- **Multer** - File upload handling

### **Keamanan & Performance**
- **Helmet** - Security headers
- **Rate Limiting** - Perlindungan terhadap abuse
- **Input Validation** - Validasi data di server-side
- **Session Authentication** - Autentikasi berbasis session
- **File Upload Security** - Validasi tipe dan ukuran file

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- npm atau yarn

### Instalasi

1. **Clone repository**
   ```bash
   git clone <repository-url>
   cd bimbel-cerdas
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Setup environment variables**
   ```bash
   cp .env.example .env
   # Edit .env dengan konfigurasi Anda
   ```

4. **Jalankan development server**
   ```bash
   # Terminal 1: Backend
   npm run dev:server

   # Terminal 2: Frontend
   npm run dev

   # Atau jalankan keduanya sekaligus
   npm run dev:all
   ```

5. **Buka browser**
   - Frontend: http://localhost:5173
   - Backend: http://localhost:4000

## 📁 Struktur Proyek

```
bimbel-cerdas/
├── src/
│   ├── components/          # Komponen React reusable
│   │   ├── RegistrationForm.tsx
│   │   └── ...
│   ├── pages/              # Halaman utama
│   │   ├── AdminDashboard.tsx
│   │   ├── Login.tsx
│   │   └── ...
│   ├── auth/               # Sistem autentikasi
│   ├── content/            # Context untuk manajemen konten
│   └── ...
├── server/
│   ├── db.ts              # Konfigurasi database SQLite
│   ├── index.ts           # Server Express utama
│   ├── contentStoreSql.ts # Operasi database konten
│   └── data/              # Folder penyimpanan file
├── public/                # Static assets
├── dist/                  # Build output
└── package.json
```

## 🔧 Konfigurasi Environment

Buat file `.env` di root directory:

```env
# Server Configuration
PORT=4000
NODE_ENV=development

# Security
SESSION_SECRET=your-super-secret-key-here
ADMIN_USER=admin
ADMIN_PASS_HASH=your-hashed-password

# CORS
CORS_ORIGINS=http://localhost:5173,https://yourdomain.com
```

## 📊 Database Schema

### Tabel `content`
Menyimpan konfigurasi konten website (hero, benefits, dll.)

### Tabel `registrations`
Menyimpan data pendaftaran tentor:
- `id` - Primary key
- `name` - Nama lengkap
- `whatsapp` - Nomor WhatsApp
- `province, city, district` - Domisili
- `field` - Bidang pengajaran
- `levels` - JSON array jenjang yang diajar
- `experience` - Pengalaman mengajar
- `created_at` - Timestamp pendaftaran

## 🔐 Admin Access

Default credentials (ubah di `.env`):
- **Username**: admin
- **Password**: 123456 (hashed)

Untuk mengubah password, generate hash baru:
```bash
node -e "const bcrypt = require('bcryptjs'); console.log(bcrypt.hashSync('newpassword', 10));"
```

## 📈 API Endpoints

### Public Endpoints
- `GET /api/content` - Ambil data konten website
- `POST /api/registration` - Submit form pendaftaran

### Admin Endpoints (Require Auth)
- `POST /api/login` - Login admin
- `POST /api/logout` - Logout admin
- `GET /api/me` - Cek status login
- `POST /api/content` - Update konten website
- `GET /api/registrations` - Ambil data registrasi
- `POST /api/upload-avatar` - Upload gambar

## 🎯 Cara Penggunaan

### Untuk Calon Tentor
1. Kunjungi halaman utama website
2. Klik "Daftar Jadi Tentor"
3. Isi form pendaftaran dengan lengkap
4. Submit dan tunggu konfirmasi

### Untuk Admin
1. Akses `/admin` dan login
2. Kelola konten website di berbagai tab
3. Lihat data registrasi di tab "Registrations"
4. Export data ke Excel jika diperlukan

## 🔍 Troubleshooting

### Common Issues

**Frontend tidak connect ke backend**
- Pastikan backend server running di port 4000
- Cek CORS_ORIGINS di .env

**Database error**
- Pastikan folder `server/data/` ada dan writable
- Restart server untuk recreate database

**Build error**
- Clear node_modules: `rm -rf node_modules && npm install`
- Update dependencies: `npm update`

## 🤝 Contributing

1. Fork repository
2. Buat feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add some AmazingFeature'`)
4. Push ke branch (`git push origin feature/AmazingFeature`)
5. Buat Pull Request

## 📄 License

Distributed under the MIT License. See `LICENSE` for more information.

## 📞 Support

Jika ada pertanyaan atau masalah, silakan buat issue di repository ini.

---

**Dibuat dengan ❤️ untuk memudahkan pendaftaran tentor profesional di Indonesia**
