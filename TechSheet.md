MASTER TECHNICAL DOCUMENT: ECO KURIR TERAS SAMARINDA v1.0
Disusun oleh: Tim Pengembang EcoKurir
Status: Final Pre-Production
Tanggal: Mei 2024

[SECTION 1] PRODUCT REQUIREMENTS DOCUMENT (PRD)
1. Product Vision & Objectives
1.1. Vision Statement
Menjadi ekosistem logistik hiperlokal berbasis kendaraan listrik (EV) yang paling efisien dan ramah lingkungan di Teras Samarinda, menstandarisasi proses pengiriman UMKM untuk meningkatkan kecepatan layanan dan mengurangi jejak karbon.

1.2. Problem Statement
Fragmentasi Logistik UMKM: UMKM mengandalkan kurir eksternal yang tidak memiliki pool di area tersebut, menyebabkan waktu tunggu pickup tidak menentu.
Inefisiensi Jarak Mikro: Pengiriman dalam radius Teras (antar lantai/zona) terlalu mahal jika menggunakan tarif standard aplikasi ride-hailing konvensional.
Polusi Udara & Suara: Penggunaan motor konvensional di area publik tertutup/semi-tertutup menambah polusi dan kebisingan.
1.3. Objectives v1.0 (MVP)
Meluncurkan pool 3 unit motor listrik terintegrasi sistem di Teras Samarinda.
Mengonboarding minimal 15 UMKM tenant sebagai pengguna aktif.
Menjalankan siklus hidup order end-to-end dengan fitur bukti foto (POD).
Mengimplementasikan Smart Dispatch berdasarkan jarak dan level baterai motor listrik.
2. Target Audience (User Personas)
Bu Rina (UMKM Owner): Penghuni tenant Lantai 2. Menerima order dari customer yang order via aplikasi/web EcoKurir. Butuh kurir yang standby 2 menit dari tokonya untuk pickup barang.
Mas Budi (Kurir Eco): Kurir pengemudi motor listrik. Khawatir baterai habis di jalan dan butuh proses serah terima barang terstandar (foto) agar terhindar dari complain.
Sinta (Customer): User yang order dari rumah/kantor via aplikasi EcoKurir. Tidak datang ke Teras Samarinda secara fisik. Butuh tracking real-time kurir yang mengantar pesanan ke alamatnya.
Mas Admin (Operator Pool): Butuh dashboard pemantauan posisi motor, level baterai real-time, dan laporan keuangan otomatis.
3. Core Modules & Functional Requirements
Module
Fitur
Deskripsi
Priority
Customer App	Browse UMKM	Daftar UMKM tenant di Teras Samarinda dengan menu/katalog.	P0
Order Creation	Customer pilih menu, input alamat pengiriman, pilih pembayaran.	P0
Order Tracking	Tracking kurir real-time di peta dari pickup sampai delivery.	P0
Smart Dispatch	Zona-Based Routing	Pembagian area (Zona A, B, C, Parkir, Luar Teras) untuk kalkulasi ongkir flat.	P0
Auto-Dispatch	Delegasi otomatis order ke kurir "Online" dengan jarak terdekat ke UMKM.	P0
Order Tracker	State machine: Pending -> Confirmed -> Assigned -> Picking Up -> In Transit -> Delivered.	P0
Proof of Delivery	Wajib upload foto saat barang diambil dari UMKM dan diserahkan ke customer.	P0
Address Book	Customer simpan multiple alamat, maps picker, zone auto-detect.	P0/P1
UMKM Panel	Order Management	Terima notif order baru, konfirmasi pesanan, siap untuk pickup kurir.	P0
UMKM Panel	Menu Management	CRUD menu, toggle available, bulk actions, upload foto.	P1
UMKM Panel	Business Hours	Jam buka per hari, holiday dates, auto-reject saat tutup.	P1
Wallet	Deposit System	Customer top up untuk bayar order. UMKM top up untuk bayar ongkir (ongkir dipotong dari saldo UMKM saat order selesai).	P0
Invoice Generator	Auto-generate riwayat pengeluaran ongkir harian/mingguan.	P1
EV Fleet Mgmt	Battery Logging	Input persentase baterai saat Start/End Shift.	P0
Low Battery Threshold	Auto-Offline-kan kurir jika baterai < 20%.	P0
Maintenance Log	Lapor kerusakan oleh kurir yang mengubah status motor jadi "Maintenance".	P1
Kurir Payout	Base pay + tip + bonus, withdrawal, COD settlement.	P0/P1
Tracking	GPS WebSocket	Lokasi kurir di-update setiap 3 detik ke peta Customer/UMKM/Admin.	P0
Admin User Mgmt	CRUD kurir/UMKM/customer, reset password, deactivate, force logout.	P1
Notification Center	In-app notification untuk semua role + push FCM.	P0/P1
Delivery Failure	Handle customer tidak ada, alamat salah, barang rusak, return flow.	P1
Refund & Reversal	Auto refund ke wallet, admin approval, dual control.	P1

4. User Flow (Alur Utama)
Alur Customer: Login -> Pilih UMKM & Menu -> Checkout + Pilih Alamat (Saved/New + Maps) -> Bayar (COD/Wallet) -> Tracking Kurir Real-time -> Terima Barang -> Rating.
Alur UMKM: Login -> Terima Notif Order Baru -> Konfirmasi Pesanan -> Serahkan ke Kurir -> Tracking -> Selesai.
Alur Kurir: Login -> Cek & Input Baterai -> Mulai Shift -> Online -> Terima Notif -> Navigasi ke UMKM -> "Sampai" -> Foto Pickup -> "Diantar" -> Navigasi ke Customer -> "Sampai" -> Foto Bukti + Input COD -> Selesai -> Akhiri Shift -> Setor Kas.
Alur Admin: Login -> Monitor Live Map -> Manage Fleet -> Verify Setoran Kas -> Manage Users (Kurir/UMKM/Customer) -> Approve Refund -> View Activity Log.
Out of Scope v1.0: IoT Telematics Real-time (baterai di-input manual), Dynamic Pricing, Integrasi GoFood/Grab.
[SECTION 2] TECHNICAL ARCHITECTURE DOCUMENT (TAD)
1. High-Level Architecture
text

  [ CUSTOMER (React Web) ]    [ KURIR (Flutter App) ]    [ UMKM / ADMIN (React Web) ]
               │                        │                                │
               ▼                        ▼                                ▼
+-----------------------------------------------------------------------------------------------+
|                           CLOUDFLARE (CDN & WAF)                                              |
+-----------------------------------------------------------------------------------------------+
               │                        │                                │
               ▼                        ▼                                ▼
+-----------------------------------------------------------------------------------------------+
|                           LOAD BALANCER (NGINX)                                               |
+-----------------------------------------------------------------------------------------------+
               │                        │                                │
       ┌───────┴───────┐        ┌───────┴───────┐                ┌───────┴───────┐
       ▼               ▼        ▼               ▼                ▼               ▼
+--------------+  +--------------+  +--------------+  +--------------+  +--------------+  +--------------+
| APP SERVER 1 |  | APP SERVER 2 |  | WEBSOCKET    |  | WORKER QUEUE |  | CUSTOMER API |  | UMKM API     |
| (Laravel)    |  | (Laravel)    |  | (Laravel     |  | (Redis Queue)|  | Endpoints    |  | Endpoints    |
+--------------+  +--------------+  |  Reverb)     |  +--------------+  +--------------+  +--------------+
       │                   │        +--------------+        │
       └─────────┬─────────┘                              │
                 ▼                                        │
+-----------------------------------------------------------------------------------------------+
|                           DATA & STORAGE LAYER                                                |
|  +------------------+  +------------------+  +------------------+                              |
|  | POSTGRESQL (Pri) |  |   REDIS (Cache/  |  |  MINIO / S3      |                              |
|  |  - Orders, Users |  |   Queue/Socket)  |  |  - POD Photos    |                              |
|  |  - Wallet Ledger |  |  - GPS Caching   |  |  - Motor Docs    |                              |
|  +------------------+  +------------------+  +------------------+                              |
+-----------------------------------------------------------------------------------------------+
2. Technology Stack
Mobile App: Flutter (Dart) - Smooth rendering peta.
Web Panel: React.js (Vite) + TailwindCSS - Dashboard interaktif.
Backend: Laravel 12 (PHP 8.3) - Reverb (native WebSocket) mengurangi biaya 3rd party.
Database: PostgreSQL - Akurasi tinggi untuk ACID transaksi Wallet.
Cache/Socket: Redis - Menyimpan GPS sementara sebelum persist ke DB.
3. Core Technical Flows
Customer Order Flow: Customer buat order -> Status: pending -> UMKM konfirmasi pesanan siap -> Status: searching_courier -> Smart Dispatch trigger.
Smart Dispatch: Query lokasi kurir dari Redis -> Hitung jarak Haversine dari UMKM ke kurir (Earth radius: 6371 km, 6 decimal precision) -> Filter baterai > 20% -> Sort by terdekat -> Tiebreaker: (1) idle time terlama, (2) lowest current_orders, (3) lowest battery -> Kirim Push Notification -> Fallback ke ranking #2 jika ditolak 30 detik -> Jika semua kurir offline/reject: order tetap searching_courier, notif ke customer "Menunggu kurir tersedia", auto-cancel setelah 15 menit.
GPS Streaming: Kurir kirim GPS tiap 3 detik -> Laravel tulis ke Redis Hash (kurir:{id}:lat) -> Broadcast via Reverb ke private-order-{id} -> DB hanya disimpan pada titik status (Picked Up, Delivered).
WebSocket Horizontal Scaling: Reverb menggunakan Redis adapter untuk broadcast antar server. Jika 2+ app server, semua WebSocket connections terhubung ke Redis pub/sub. Client terhubung ke server manapun, pesan di-broadcast via Redis ke semua server. NGINX load balancer: no sticky sessions needed (Redis handles cross-server broadcast). Reverb config: BROADCAST_DRIVER=redis, CACHE_DRIVER=redis.
Low Battery Logic: Kurir update baterai 15% -> Backend trigger Event BatteryCritical -> Update DB -> Ubah status kurir jadi Offline di Redis -> Kirim alert ke Admin -> Kurir bisa online kembali setelah baterai >= 25% (manual toggle).
Order Code Generation: Format ECO-YYMMDD-XXX. XXX = sequence per-hari (reset 00:00 WITA). Atomic increment via Redis INCR eco:order_seq:YYYYMMDD -> format 3 digit -> jika midnight, Redis key baru otomatis. Idempotency: POST /orders wajib kirim idempotency_key (UUID v4), backend simpan di Redis 24 jam, reject duplikat.
Max Concurrent Orders per Kurir: 1 order aktif pada satu waktu. Kurir tidak bisa accept order baru sampai order saat ini delivered/failed.
UMKM Close with Active Orders: Jika UMKM toggle "Tutup" saat ada order pending/confirmed, order tetap diproses (tidak auto-cancel). Toggle hanya menolak order BARU.
Duplicate Order Prevention: Frontend disable checkout button setelah submit. Backend require idempotency_key. Jika double-submit terdeteksi, return existing order (bukan buat baru).
Menu Price Lock: Harga dikunci saat order dibuat (disimpan di order_items.price). Perubahan harga UMKM setelahnya tidak mempengaruhi order yang sudah dibuat.
Tip Handling: COD -> tip adalah cash langsung ke kurir (tidak lewat sistem). Wallet -> tip ditambahkan ke customer_payable, dipotong dari customer wallet, dicatat di orders.tip_amount, dikreditkan ke kurir wallet saat shift selesai.
Payment Model (Final):
- Customer pays: items_total + tip_amount (via wallet atau COD)
- UMKM pays: delivery_fee (ongkir) -> dipotong dari saldo UMKM wallet saat order delivered
- EcoKurir revenue: delivery_fee (dari UMKM wallet)
- Kurir earns: base_pay (Rp 2.000/order) + tip_amount (100% milik kurir)
- grand_total di database = items_total + delivery_fee + tip_amount (untuk accounting/audit)
- customer_payable = items_total + tip_amount
- umkm_payable = delivery_fee
Order Timeout (UMKM no confirm): Jika order status pending > 10 menit tanpa konfirmasi UMKM -> auto-cancel, refund full ke customer wallet (items_total + tip), notif ke UMKM "Order ECO-xxx dibatalkan otomatis karena tidak dikonfirmasi".
Shift End Mid-Order: Jika kurir klik "End Shift" saat ada order in_transit -> sistem tolak dengan error "Selesaikan order aktif terlebih dahulu". Kurir wajib complete/fail order dulu sebelum bisa end shift.
COD Amount Validation: Kurir input cod_amount di proof-delivered. Backend validasi: cod_amount HARUS >= grand_total (sudah termasuk tip_amount). Jika kurang -> reject dengan error "Jumlah uang tidak sesuai". Selisih > Rp 1.000 -> flag untuk admin review.
Battery Re-activation: Kurir offline karena baterai < 20% -> setelah charge dan update baterai >= 25%, kurir bisa manual toggle Online kembali.
[SECTION 3] DATABASE DESIGN DOCUMENT (ERD)
Semua tabel menggunakan InnoDB engine, UTF-8mb4 charset. Foreign key CASCADE rules: ON DELETE RESTRICT untuk data finansial (orders, wallet_transactions), ON DELETE SET NULL untuk data opsional (kurir_id di orders), ON DELETE CASCADE untuk data dependen (order_items, notifications). Semua tabel punya deleted_at timestamp untuk soft delete kecuali wallet_transactions dan refunds (hard delete tidak diperbolehkan untuk audit). CHECK constraints diterapkan di migration.

1. Auth & Users
sql

Table users {
  id bigint [pk, increment]
  uuid varchar(36) [unique]
  name varchar(255) [not null]
  phone varchar(20) [unique]
  email varchar(255) [unique, nullable] // Untuk admin login
  password varchar(255) [nullable] // bcrypt, cost factor 12
  role enum('admin', 'umkm', 'kurir', 'customer') [not null]
  is_active boolean [default: true]
  deleted_at timestamp [nullable] // Soft delete untuk PDPL right to erasure
  created_at timestamp
  updated_at timestamp

  Indexes: INDEX(phone), INDEX(email), INDEX(role, is_active)
  CHECK: role IN ('admin','umkm','kurir','customer')
}

Table user_fcm_tokens {
  id bigint [pk, increment]
  user_id bigint [not null, ref: > users.id, on delete cascade]
  fcm_token varchar(500) [unique, not null]
  device_info varchar(255) [nullable]
  is_active boolean [default: true]
  created_at timestamp
  updated_at timestamp

  Indexes: INDEX(user_id, is_active), INDEX(fcm_token)
}

Table otp_sessions {
  id bigint [pk, increment]
  phone varchar(20) [not null, index]
  otp_code varchar(6) [not null]
  expires_at timestamp [not null]
  attempts int [default: 0]
  is_used boolean [default: false]
  created_at timestamp

  Indexes: INDEX(phone, expires_at), INDEX(phone, is_used)
  CHECK: attempts >= 0 AND attempts <= 5
}

2. UMKM & Wallet
sql

Table umkm_profiles {
  id bigint [pk, increment]
  user_id bigint [unique, not null, ref: > users.id, on delete cascade]
  shop_name varchar(255) [not null]
  zone_code enum('zona_a', 'zona_b', 'zona_c', 'zona_d') [not null]
  floor int [not null]
  balance_decimal decimal(15,2) [default: 0]
  is_open boolean [default: false]
  description text [nullable]
  cover_photo_path string [nullable]
  operating_hours json [nullable] // {"mon": {"open": "08:00", "close": "22:00", "is_open": true}, ...}
  deleted_at timestamp [nullable]
  created_at timestamp
  updated_at timestamp

  Indexes: INDEX(zone_code, is_open), INDEX(user_id)
  CHECK: balance_decimal >= 0, floor > 0
}

Table umkm_holidays {
  id bigint [pk, increment]
  umkm_id bigint [not null, ref: > umkm_profiles.id, on delete cascade]
  date date [not null]
  reason varchar(255) [nullable]
  created_at timestamp

  Indexes: INDEX(umkm_id, date), UNIQUE(umkm_id, date)
}

Table menu_items {
  id bigint [pk, increment]
  umkm_id bigint [not null, ref: > umkm_profiles.id, on delete cascade]
  name varchar(255) [not null]
  description text [nullable]
  price decimal(10,2) [not null]
  category varchar(100) [nullable]
  photo_path string [nullable]
  is_available boolean [default: true]
  is_featured boolean [default: false]
  sort_order int [default: 0]
  deleted_at timestamp [nullable] // Soft delete
  created_at timestamp
  updated_at timestamp

  Indexes: INDEX(umkm_id, is_available, deleted_at), INDEX(umkm_id, category, is_available), INDEX(is_featured, sort_order)
  CHECK: price >= 1000, sort_order >= 0
}

Table customer_profiles {
  id bigint [pk, increment]
  user_id bigint [unique, not null, ref: > users.id, on delete cascade]
  default_address text [nullable]
  default_lat decimal(10,8) [nullable]
  default_lng decimal(11,8) [nullable]
  wallet_balance decimal(15,2) [default: 0] // Bisa negatif jika ada penalti COD belum lunas
  deleted_at timestamp [nullable]
  created_at timestamp
  updated_at timestamp

  Indexes: INDEX(user_id)
}

Table customer_addresses {
  id bigint [pk, increment]
  customer_id bigint [not null, ref: > users.id, on delete cascade]
  label varchar(50) [not null]
  address text [not null]
  lat decimal(10,8) [not null]
  lng decimal(11,8) [not null]
  zone_code varchar(50) [nullable]
  is_default boolean [default: false]
  deleted_at timestamp [nullable]
  created_at timestamp
  updated_at timestamp

  Indexes: INDEX(customer_id, is_default, deleted_at), INDEX(customer_id, label)
  CHECK: lat BETWEEN -90 AND 90, lng BETWEEN -180 AND 180
  // Max 10 addresses per customer (enforced di application layer)
}

Table wallet_transactions {
  id bigint [pk, increment]
  user_type enum('customer', 'umkm') [not null]
  user_id bigint [not null]
  type enum('credit', 'debit') [not null]
  amount decimal(15,2) [not null]
  description varchar(255) [not null]
  reference_type varchar(50) [nullable]
  reference_id bigint [nullable]
  balance_before decimal(15,2) [not null]
  balance_after decimal(15,2) [not null]
  idempotency_key varchar(64) [unique, nullable] // Untuk webhook idempotency
  created_at timestamp

  Indexes: INDEX(user_type, user_id, created_at), INDEX(reference_type, reference_id), INDEX(user_type, user_id, type, created_at), INDEX(idempotency_key)
  CHECK: amount > 0, type IN ('credit','debit')
}

3. Fleet Management
sql

Table motors {
  id bigint [pk, increment]
  plate_number varchar(20) [unique, not null]
  brand varchar(50) [not null]
  current_battery_percent int [default: 100]
  status enum('available', 'in_use', 'charging', 'maintenance') [default: 'available']
  current_kurir_id bigint [nullable, ref: > users.id, on delete set null]
  deleted_at timestamp [nullable]
  created_at timestamp
  updated_at timestamp

  Indexes: INDEX(status, current_battery_percent), INDEX(current_kurir_id), INDEX(plate_number)
  CHECK: current_battery_percent BETWEEN 0 AND 100
}

Table motor_maintenance_logs {
  id bigint [pk, increment]
  motor_id bigint [not null, ref: > motors.id, on delete cascade]
  reported_by bigint [not null, ref: > users.id, on delete set null]
  issue_description text [not null]
  photo_path string [nullable]
  status enum('reported', 'repairing', 'resolved') [default: 'reported']
  resolved_at timestamp [nullable]
  resolved_by bigint [nullable, ref: > users.id, on delete set null]
  created_at timestamp
  updated_at timestamp

  Indexes: INDEX(motor_id, status), INDEX(reported_by), INDEX(status, created_at)
}

Table kurir_shifts {
  id bigint [pk, increment]
  kurir_id bigint [not null, ref: > users.id, on delete cascade]
  motor_id bigint [not null, ref: > motors.id, on delete restrict]
  battery_start int [not null]
  battery_end int [nullable]
  started_at timestamp [not null]
  ended_at timestamp [nullable]
  total_orders int [default: 0]
  total_cod_cash decimal(15,2) [default: 0]
  total_base_pay decimal(15,2) [default: 0]
  status enum('active', 'ended', 'pending_settlement') [default: 'active']
  notes text [nullable]
  created_at timestamp
  updated_at timestamp

  Indexes: INDEX(kurir_id, status, started_at), INDEX(motor_id, started_at), INDEX(status, started_at)
  CHECK: battery_start BETWEEN 0 AND 100, (battery_end IS NULL OR battery_end BETWEEN 0 AND 100), total_orders >= 0, total_cod_cash >= 0, total_base_pay >= 0
}

Table battery_logs {
  id bigint [pk, increment]
  kurir_id bigint [not null, ref: > users.id, on delete cascade]
  motor_id bigint [not null, ref: > motors.id, on delete cascade]
  percent int [not null]
  logged_at timestamp [not null]
  created_at timestamp

  Indexes: INDEX(kurir_id, logged_at), INDEX(motor_id, logged_at)
  CHECK: percent BETWEEN 0 AND 100
}

Table cash_settlements {
  id bigint [pk, increment]
  kurir_id bigint [not null, ref: > users.id, on delete cascade]
  shift_id bigint [nullable, ref: > kurir_shifts.id, on delete set null]
  amount_expected decimal(15,2) [not null]
  amount_actual decimal(15,2) [not null]
  difference decimal(15,2) [not null]
  status enum('pending', 'matched', 'shortage', 'overage') [default: 'pending']
  verified_by bigint [nullable, ref: > users.id, on delete set null]
  verified_at timestamp [nullable]
  notes text [nullable]
  created_at timestamp
  updated_at timestamp

  Indexes: INDEX(kurir_id, status), INDEX(shift_id), INDEX(verified_by, verified_at), INDEX(status, created_at)
  CHECK: amount_expected >= 0, amount_actual >= 0
}

Table kurir_wallets {
  id bigint [pk, increment]
  user_id bigint [unique, not null, ref: > users.id, on delete cascade]
  balance_decimal decimal(15,2) [default: 0]
  total_earned_lifetime decimal(15,2) [default: 0]
  created_at timestamp
  updated_at timestamp

  Indexes: INDEX(user_id)
  CHECK: balance_decimal >= 0, total_earned_lifetime >= 0
}

Table kurir_payouts {
  id bigint [pk, increment]
  kurir_id bigint [not null, ref: > users.id, on delete cascade]
  shift_id bigint [nullable, ref: > kurir_shifts.id, on delete set null]
  type enum('base_pay', 'tip', 'bonus', 'penalty', 'withdrawal') [not null]
  amount decimal(15,2) [not null]
  description varchar(255) [not null]
  reference_type varchar(50) [nullable]
  reference_id bigint [nullable]
  balance_before decimal(15,2) [not null]
  balance_after decimal(15,2) [not null]
  status enum('pending', 'approved', 'rejected') [default: 'pending']
  approved_by bigint [nullable, ref: > users.id, on delete set null]
  rejection_reason varchar(255) [nullable]
  created_at timestamp
  updated_at timestamp

  Indexes: INDEX(kurir_id, type, created_at), INDEX(kurir_id, status), INDEX(shift_id), INDEX(type, status, created_at)
  CHECK: amount > 0
}

4. Order & Dispatch
sql

Table orders {
  id bigint [pk, increment]
  order_code varchar(50) [unique, not null] // ECO-240525-001
  customer_id bigint [not null, ref: > users.id, on delete restrict]
  umkm_id bigint [not null, ref: > umkm_profiles.id, on delete restrict]
  kurir_id bigint [nullable, ref: > users.id, on delete set null]

  delivery_address text [not null]
  delivery_lat decimal(10,8) [not null]
  delivery_lng decimal(11,8) [not null]
  delivery_notes text [nullable]
  delivery_zone_code varchar(50) [nullable] // Zona yang dihitung saat checkout

  items_total decimal(15,2) [default: 0]
  delivery_fee decimal(10,2) [not null]
  tip_amount decimal(10,2) [default: 0]
  grand_total decimal(15,2) [not null] // items_total + delivery_fee + tip_amount
  payment_method enum('customer_wallet', 'customer_cod') [not null]
  payment_status enum('unpaid', 'paid', 'settled') [default: 'unpaid']

  status enum('pending', 'confirmed', 'searching_courier', 'assigned', 'picked_up', 'in_transit', 'delivered', 'delivered_fail', 'returned_to_umkm', 'damaged', 'wrong_item', 'incident', 'cancelled') [default: 'pending']
  cancellation_reason varchar(255) [nullable]
  penalty_fee decimal(10,2) [default: 0]

  rating int [nullable, 1-5]
  review text [nullable]

  idempotency_key varchar(64) [unique, nullable] // Prevent duplicate orders

  confirmed_at timestamp [nullable]
  assigned_at timestamp [nullable]
  picked_up_at timestamp [nullable]
  delivered_at timestamp [nullable]
  created_at timestamp
  updated_at timestamp

  Indexes: INDEX(customer_id, status, created_at), INDEX(umkm_id, status, created_at), INDEX(kurir_id, status), INDEX(order_code), INDEX(status, created_at), INDEX(payment_method, payment_status), INDEX(delivery_zone_code, created_at)
  CHECK: items_total >= 0, delivery_fee >= 0, tip_amount >= 0, grand_total = items_total + delivery_fee + tip_amount, (rating IS NULL OR rating BETWEEN 1 AND 5), penalty_fee >= 0
}

Table order_items {
  id bigint [pk, increment]
  order_id bigint [not null, ref: > orders.id, on delete cascade]
  menu_item_id bigint [nullable, ref: > menu_items.id, on delete set null]
  item_name varchar(255) [not null]
  quantity int [not null]
  price decimal(10,2) [not null] // Harga dikunci saat order dibuat
  notes text [nullable]

  Indexes: INDEX(order_id), INDEX(menu_item_id)
  CHECK: quantity > 0, price >= 1000
}

Table order_proof_photos {
  id bigint [pk, increment]
  order_id bigint [not null, ref: > orders.id, on delete cascade]
  type enum('pickup', 'delivered', 'failure') [not null]
  file_path string [not null]
  uploaded_by bigint [not null, ref: > users.id, on delete set null]
  created_at timestamp

  Indexes: INDEX(order_id, type), INDEX(order_id)
}

Table refunds {
  id bigint [pk, increment]
  order_id bigint [not null, ref: > orders.id, on delete restrict]
  requested_by enum('customer', 'umkm', 'admin') [not null]
  requester_id bigint [not null, ref: > users.id, on delete restrict]
  amount decimal(15,2) [not null]
  reason varchar(255) [not null]
  status enum('pending', 'approved', 'rejected', 'processed') [default: 'pending']
  requires_approval boolean [default: false] // true jika amount > 50000
  approved_by bigint [nullable, ref: > users.id, on delete set null]
  approved_at timestamp [nullable]
  rejection_reason varchar(255) [nullable]
  processed_at timestamp [nullable]
  wallet_transaction_id bigint [nullable, ref: > wallet_transactions.id, on delete set null]
  created_at timestamp
  updated_at timestamp

  Indexes: INDEX(order_id), INDEX(requester_id, status), INDEX(status, created_at), INDEX(requires_approval, status)
  CHECK: amount > 0
}

Table notifications {
  id bigint [pk, increment]
  user_id bigint [not null, ref: > users.id, on delete cascade]
  user_type enum('customer', 'umkm', 'kurir', 'admin') [not null]
  type varchar(50) [not null]
  title varchar(255) [not null]
  body text [not null]
  data json [nullable]
  is_read boolean [default: false]
  read_at timestamp [nullable]
  created_at timestamp

  Indexes: INDEX(user_id, user_type, is_read, created_at), INDEX(user_type, is_read, created_at), INDEX(type, created_at)
}

5. Supporting Tables
sql

Table delivery_zones {
  id bigint [pk, increment]
  zone_code varchar(50) [unique, not null]
  zone_name varchar(255) [not null]
  flat_rate decimal(10,2) [not null]
  is_active boolean [default: true]
  created_at timestamp
  updated_at timestamp

  Indexes: INDEX(zone_code, is_active)
  CHECK: flat_rate >= 0
}

Table payment_webhooks {
  id bigint [pk, increment]
  provider varchar(50) [not null] // "midtrans", "xendit"
  external_id varchar(100) [unique, not null] // Payment gateway transaction ID
  order_type enum('customer_topup', 'umkm_topup') [not null]
  user_id bigint [not null]
  amount decimal(15,2) [not null]
  status enum('pending', 'success', 'failed', 'expired') [default: 'pending']
  payload json [not null] // Full webhook payload untuk debugging
  processed_at timestamp [nullable]
  created_at timestamp
  updated_at timestamp

  Indexes: INDEX(external_id), INDEX(provider, status), INDEX(user_id, order_type, created_at), INDEX(status, created_at)
  CHECK: amount > 0
}

Table activity_logs {
  id bigint [pk, increment]
  user_id bigint [nullable, ref: > users.id, on delete set null]
  user_role enum('admin', 'umkm', 'kurir', 'customer', 'system') [not null]
  action varchar(100) [not null] // "force_offline", "reset_password", "deactivate", "approve_refund", dll
  target_type varchar(50) [nullable] // "user", "order", "motor", "refund"
  target_id bigint [nullable]
  details json [nullable] // {"old_value": ..., "new_value": ...}
  ip_address varchar(45) [nullable]
  user_agent varchar(255) [nullable]
  created_at timestamp

  Indexes: INDEX(user_id, created_at), INDEX(user_role, action, created_at), INDEX(target_type, target_id), INDEX(created_at)
  // Auto-cleanup: older than 90 hari via scheduled command
}
[SECTION 4] UI/UX FLOW & SCREEN SPECIFICATIONS
Design System: Warna utama sage-deep (#dd7922), sky-deep (#2980b9), gold-deep (#c49a3c), blush-light (#fde8e8). Typography: Inter (Google Fonts), base 14px. Spacing: 4px grid system. Border radius: 12px (cards), 8px (buttons), 16px (modals). Shadows: sm (0 1px 2px), md (0 4px 6px), lg (0 10px 15px). Icons: Heroicons (outline). Semua screen mengikuti state standards di Section 41.

CS-01 (Customer Home): Search bar (search by UMKM name + menu items, fuzzy match, debounce 300ms), kategori tabs (Semua, Kuliner, Fashion, Kerajinan, dll), list UMKM card (foto, nama, rating avg, estimasi waktu, badge Buka/Tutup, zone label). Empty state: "Belum ada UMKM di area ini". Sort: terdekat, rating tertinggi.

CS-02 (Customer UMKM Detail): Header toko (foto cover, nama, deskripsi, rating, jam buka, badge status), kategori menu tabs, list menu card (foto thumbnail, nama, harga, deskripsi singkat, tombol +). Floating cart button (badge jumlah item). Empty state: "Menu belum tersedia".

CS-03 (Customer Checkout): Ringkasan pesanan (list item + qty + harga), pilih alamat (saved addresses list + tombol tambah alamat baru), maps picker untuk alamat baru, estimasi ongkir by zone (ditampilkan sebagai info, bukan dibebankan ke customer), pilih pembayaran (Wallet/COD), input tip (opsional, preset: 0, 2000, 5000, 10000), total customer_payable = items_total + tip_amount. Catatan: ongkir (delivery_fee) TIDAK dibayar customer, melainkan dipotong dari saldo UMKM saat order selesai. Tombol "Buat Pesanan" (disabled jika saldo customer tidak cukup untuk items_total + tip).

CS-04 (Customer Tracking): Peta besar (marker kurir bergerak real-time), timeline status order (7 step), info kurir (nama, motor plate, telepon masked, tombol hubungi), estimasi tiba, tombol "Batalkan" (jika eligible).

CS-05 (Customer Address Management): URL /customer/addresses. Header "Alamat Tersimpan" + tombol "Tambah Alamat". List: label, alamat, badge Default, tombol edit/hapus/jadikan default. Form: label (dropdown), alamat (textarea), maps picker, auto-detect zone + ongkir estimasi, toggle default. Max 10 alamat.

CS-06 (Customer Cart): URL /cart. Header "Keranjang" + nama UMKM. Cart terbatas pada 1 UMKM per waktu. Jika customer menambah item dari UMKM berbeda saat sudah ada item di cart, tampilkan konfirmasi "Ganti keranjang dengan menu dari {UMKM baru}?" -> jika ya, cart lama dihapus, cart baru diisi. List item (foto, nama, harga, qty stepper +/-, tombol hapus). Subtotal items_total. Tombol "Checkout" (disabled jika cart kosong). Empty state: "Keranjang kosong" + "Mulai belanja dari UMKM favorit Anda" + CTA ke /customer/home. Cart disimpan di localStorage, otomatis cleared setelah order berhasil dibuat.

CS-07 (Customer Wallet): URL /customer/wallet. Saldo card (besar, warna sage-deep). Tombol "Top Up". Riwayat transaksi (credit/debit, amount, description, tanggal). Empty state: "Belum ada transaksi".

CS-08 (Customer Orders): URL /customer/orders. List order card (order_code, UMKM name, status badge, tanggal, total). Filter: Semua, Aktif, Selesai, Dibatalkan. Tap -> detail + tracking. Empty state: "Belum ada pesanan" + CTA ke /customer/home.

CS-09 (Customer Login/OTP): URL /customer/login. Input no HP (format 08xx), tombol "Kirim OTP". Setelah kirim: input 6 digit OTP (6 box), timer 5 menit, tombol "Kirim Ulang" (disabled 60 detik). Success -> redirect ke /customer/home.

CS-10 (Customer Profile): URL /customer/profile. Header "Profil Saya". Card: nama (editable), no HP (readonly), email (editable), tombol "Ganti Password". Tombol "Logout" (konfirmasi). Empty state: N/A (selalu ada data setelah login).

CS-12 (Customer Notifications): URL /customer/notifications. Header "Notifikasi" + badge unread count + tombol "Tandai Semua Dibaca". List: icon (sesuai type), judul, body, waktu relatif ("5 menit lalu"), badge unread. Tap -> navigate ke halaman terkait (order detail, wallet, dll). Filter: Semua / Belum Dibaca. Empty state: "Belum ada notifikasi".

UM-01 (UMKM Dashboard): Wallet Card (saldo, tombol Top Up). Toggle Buka/Tutup toko. Active Orders ticker (jumlah order pending). Quick stats: order hari ini, revenue hari ini, rating rata-rata. List order masuk (card: order_code, customer name (masked), items count, total, tombol "Konfirmasi").

UM-02 (UMKM Order Detail): Detail pesanan (order_code, customer name masked, items list, total, alamat delivery, payment method). Tombol "Konfirmasi Siap" (trigger dispatch). Status timeline.

UM-03 (UMKM Menu Management): URL /umkm/menu. Header "Kelola Menu" + tombol "Tambah Menu". List: foto, nama, harga, kategori, toggle available, edit/hapus. Form: nama, deskripsi, harga, kategori (dropdown), upload foto, toggle featured, toggle available. Bulk: "Set All Unavailable", "Set All Available". Search + filter by category.

UM-04 (UMKM Settings): URL /umkm/settings. Profil: nama toko (readonly), deskripsi, foto cover. Jam operasional: per hari (open/close time, toggle aktif). Toggle Buka/Tutup manual. Kontak: no HP (readonly), email. Ganti password.

UM-05 (UMKM Wallet): URL /umkm/wallet. Saldo card. Tombol Top Up. Riwayat transaksi (credit/debit, amount, description, tanggal, reference). Empty state: "Belum ada transaksi".

UM-06 (UMKM Orders): URL /umkm/orders. List semua pesanan. Filter: Semua, Pending, Confirmed, Active, Selesai, Dibatalkan. Card: order_code, customer masked, items count, total, status, tanggal. Tap -> detail.

UM-07 (UMKM Login/OTP): Sama dengan CS-09, redirect ke /umkm/dashboard.

UM-08 (UMKM Notifications): URL /umkm/notifications. Sama dengan spec Section 42.2.

KR-01 (Kurir Home): Battery Card besar (warna dinamis: Hijau >50%, Kuning 20-50%, Merah <20%, progress bar). Toggle Online/Offline (disabled jika baterai <20%). Summary hari ini: order selesai, base pay, COD collected. Tombol "Mulai Shift" (jika belum start) / "Akhiri Shift" (jika sudah start).

KR-02 (Kurir Order Execution): Step Indicator UI (1. Menuju Toko -> 2. Di Toko -> 3. Diantar -> 4. Selesai). Action Button besar berubah teks sesuai step. Info order: UMKM name, address, items count, grand_total, customer address (masked: kelurahan/kecamatan). Floating Maps Button (open Google Maps/Mapbox dengan koordinat). Step 2: wajib upload foto pickup. Step 4: wajib upload foto delivery + input COD amount (jika COD).

KR-03 (Kurir Wallet): URL /kurir/wallet. Saldo card. Riwayat earning (base_pay, tip, bonus, withdrawal). Tombol "Tarik Saldo" (min Rp 50.000, input rekening bank). Empty state: "Belum ada earning".

KR-04 (Kurir History): URL /kurir/order/history. List order yang sudah selesai. Card: order_code, UMKM name, tanggal, base pay, status. Filter: Semua, Selesai, Gagal.

KR-05 (Kurir Login): URL /kurir/login. Input no HP + password. Tombol "Login". Error: "No HP atau password salah". Success -> redirect ke /kurir/home.

KR-06 (Kurir Notifications): URL /kurir/notifications. Header "Notifikasi" + badge unread count + tombol "Tandai Semua Dibaca". List: icon, judul, body, waktu relatif, badge unread. Tap -> navigate ke halaman terkait. Filter: Semua / Belum Dibaca. Empty state: "Belum ada notifikasi".

KR-07 (Kurir Profile): URL /kurir/profile. Header "Profil Saya". Card: nama (editable), no HP (readonly), motor plate (readonly), motor brand (readonly), tombol "Ganti Password". Tombol "Logout" (konfirmasi). Empty state: N/A.

AD-01 (Admin Telemetry): Map besar semua titik kurir (warna = baterai). Motor Grid List di samping peta. Stats bar: total kurir online, total order aktif, failure rate hari ini.

AD-02 (Admin Finance): Rekonsiliasi harian. Stats: total ongkir masuk, total saldo ditarik, total COD collected, total payout kurir, selisih. Export Excel. Tabel transaksi (filter: date range, type).

AD-03 (Admin Kurir Management): URL /admin/kurir. Tabel: nama, no HP, motor plate, status, baterai, online/offline, total order bulan ini, rating, aksi (view detail, force offline, reset pw, deactivate, edit). Form tambah kurir: nama, no HP, password, motor plate, motor brand. Filter: status, online/offline, baterai rendah.

AD-04 (Admin UMKM Management): URL /admin/umkm. Tabel: nama toko, pemilik, no HP, zona, status, total order bulan ini, rating, aksi (view detail, deactivate, reset pw, edit). Form tambah UMKM: nama toko, pemilik, no HP, zona, lantai, kategori, password.

AD-05 (Admin Customer Management): URL /admin/customers. Tabel: nama, no HP, saldo, total order, rating, tanggal registrasi. Aksi: view detail, deactivate, reset pw. Filter: saldo negatif.

AD-06 (Admin Activity Log): URL /admin/logs. Tabel: timestamp, user (role + nama), action, details, IP. Filter: date range, role, action type. Export CSV.

AD-07 (Admin Dashboard Stats): URL /admin (landing). KPI cards: Total Order Hari Ini, Revenue Hari Ini (ongkir), Kurir Online, Order Aktif, Failure Rate (%), Saldo UMKM Total, Saldo Customer Total. Chart: order trend 7 hari terakhir. Quick actions: Force Offline Kurir, Approve Refund, Verify Settlement.

AD-08 (Admin Refund Management): URL /admin/refunds. Tabel: order_code, customer, amount, reason, status (pending/approved/rejected/processed), requested by, tanggal. Aksi: Approve (jika pending), Reject (input alasan), View Detail. Filter: status, date range. Badge unread count untuk pending refunds.

AD-09 (Admin Settlement): URL /admin/settlements. Tabel: kurir name, shift date, amount expected, amount actual, difference, status (pending/matched/shortage/overage). Aksi: Verify (input amount actual + notes), View Detail. Filter: status, date range, kurir.

AD-10 (Admin Motor Management): URL /admin/motors. Tabel: plate number, brand, battery %, status (available/in_use/charging/maintenance), assigned kurir, aksi (edit, set charging, set maintenance, retire). Form tambah motor: plate number, brand.

AD-11 (Admin Zone Management): URL /admin/zones. Tabel: zone code, zone name, flat rate, is_active. Aksi: Edit rate, toggle active. Form: zone code, zone name, flat rate.

AD-12 (Admin Login): URL /admin/login. Input email + password. 2FA optional (TOTP input setelah login berhasil). Tombol "Login".

AD-13 (Admin Notifications): URL /admin/notifications. Header "Notifikasi" + badge unread count + tombol "Tandai Semua Dibaca". List: icon, judul, body, waktu relatif, badge unread. Tap -> navigate ke halaman terkait. Filter: Semua / Belum Dibaca. Empty state: "Belum ada notifikasi".

AD-14 (Admin Profile): URL /admin/profile. Header "Profil Saya". Card: nama (editable), email (editable), role (readonly), tombol "Ganti Password". Tombol "2FA Setup" (jika belum aktif, untuk super_admin). Tombol "Logout" (konfirmasi). Empty state: N/A.

Sitemap:

text

├── /customer (React Web)     : /login, /home, /umkm/{id}, /cart, /checkout, /order/{id}/tracking, /orders, /wallet, /addresses, /profile, /notifications
├── /kurir (Flutter App)      : /login, /home, /order/active, /order/history, /motor, /wallet, /profile, /notifications
├── /umkm (React Web)         : /login, /dashboard, /orders, /menu, /settings, /wallet, /notifications
└── /admin (React Web)        : /login, /dashboard (Map + Stats), /fleet, /motors, /zones, /orders, /finance, /refunds, /settlements, /kurir, /umkm, /customers, /logs, /profile, /notifications
[SECTION 5] SECURITY REQUIREMENTS DOCUMENT (SRD)
Threat: Wallet Manipulation -> Defense: DB Transactions dengan lockForUpdate() pada customer_profiles dan umkm_profiles saat decrement saldo mencegah race condition. Semua wallet operation wajib dalam DB transaction. Idempotency key untuk webhook callbacks.
Threat: Fake GPS Spoofing -> Defense: Cek native Settings.Secure.ALLOW_MOCK_LOCATION di Flutter. Backend menolak koordinat jika logika kecepatan > 80km/jam di area Teras. GPS validation: max delta 500m per 3 detik.
Threat: Brute Force OTP -> Defense: Maks 3x request OTP per jam. Masa berlaku 5 menit. Max 5 attempts verify per session. Block 1 jam setelah 5 attempts gagal.
Threat: XSS (Stored & Reflected) -> Defense: Semua user input (delivery_notes, review, issue_description, menu description, shop description) disanitasi via htmlspecialchars() di backend sebelum save. Frontend React otomatis escape. Content-Security-Policy header: default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data: https:; connect-src 'self' https://api.ecokurir.id wss://ws.ecokurir.id.
Threat: CSRF -> Defense: Laravel Sanctum CSRF token untuk web routes. XSRF-TOKEN cookie + X-XSRF-TOKEN header. Token rotation setiap 30 menit.
Threat: SQL Injection -> Defense: Eloquent ORM parameterized queries. No raw queries tanpa parameter binding.
Threat: Data Privacy (PII) -> Defense: Alamat customer di-mask di layar kurir: "Jl. ***, Kelurahan ***, Kecamatan ***". No HP customer di-mask: "0812-XXXX-3456". Kurir hanya bisa klik "Hubungi" (implicit intent), tidak bisa copy. Email admin di-mask di log.
Threat: Password Compromise -> Defense: Password hashing bcrypt cost factor 12. Password policy: min 8 chars, 1 uppercase, 1 number, 1 special char. Password tidak boleh sama dengan 3 password terakhir.
Threat: Session Hijacking -> Defense: HttpOnly + Secure + SameSite=Strict untuk semua cookies. Session timeout 8 jam inactivity. Token binding ke device fingerprint (kurir).
Threat: API Abuse -> Defense: Rate limiting per endpoint group (Section 19). API key rotation setiap 90 hari. HTTPS enforcement (HSTS max-age=31536000, includeSubDomains, preload).
Threat: File Upload Malware -> Defense: Hanya terima .jpg/.png, wajib validasi MIME type backend (finfo_file), wajib strip EXIF GPS data dari foto POD sebelum disimpan ke MinIO. Max 5MB. Scan dengan ClamAV (opsional v1.1).
Threat: Man-in-the-Middle -> Defense: HTTPS everywhere. HTTP to HTTPS redirect (301). HSTS header. SSL via Let's Encrypt dengan auto-renewal (certbot cron: 0 0 * * 0). TLS 1.2 minimum.
Threat: CORS Abuse -> Defense: CORS config: allowed origins: https://app.ecokurir.id, https://staging.ecokurir.id, http://localhost:5173 (dev only). Allowed methods: GET, POST, PATCH, DELETE, OPTIONS. Allowed headers: Content-Type, Authorization, X-XSRF-TOKEN. Max age: 3600. No wildcard.
Threat: Admin Account Takeover -> Defense: 2FA TOTP untuk super_admin (Google Authenticator). Backup codes (5x) disimpan hashed. Rate limit: 10 login attempts per 15 menit per IP. Force offline, deactivate, reset password: audit log wajib, IP recorded.
Threat: Backup Data Exposure -> Defense: PostgreSQL backups encrypted dengan AES-256 sebelum upload ke S3 Glacier. S3 bucket: block public access, encryption at rest (SSE-S3), versioning enabled. Backup encryption key stored in AWS KMS / HashiCorp Vault.
Data Masking Implementation:
- Customer address di kurir view: ambil hanya kelurahan/kecamatan dari full address, replace street details dengan "***"
- Phone masking: substr(phone, 0, 4) + "-XXXX-" + substr(phone, -4)
- Email masking: substr before @ -> first 2 chars + "***@" + domain
Incident Response Plan:
1. Detect: Monitoring alert / user report / log analysis
2. Contain: Revoke affected tokens, disable compromised accounts, isolate affected servers
3. Assess: Determine scope (which data, how many users, time range)
4. Notify: Email + in-app notification ke affected users dalam 3x24 jam (PDPL requirement). Report ke Otoritas Perlindungan Data Pribadi jika > 1000 users affected.
5. Remediate: Patch vulnerability, rotate all affected keys, update security controls
6. Review: Post-incident report, update runbook, implement preventive measures
Security Headers (NGINX):
- Strict-Transport-Security: max-age=31536000; includeSubDomains; preload
- X-Content-Type-Options: nosniff
- X-Frame-Options: DENY
- X-XSS-Protection: 0 (rely on CSP)
- Referrer-Policy: strict-origin-when-cross-origin
- Content-Security-Policy: (see above)
- Permissions-Policy: geolocation=(self), camera=(self), microphone=()
[SECTION 6] APPENDIX: BUSINESS RULES & API CONTRACT
Bagian ini menjawab gap teknis agar programmer bisa langsung coding tanpa ambiguitas bisnis.

6.1. Master Data Bisnis (Zona & Tarif Ongkir)
Sistem menggunakan logika Flat Rate berdasarkan Master Data berikut di database (tabel delivery_zones):

Kode Zona
Nama Zona (Teras Samarinda)
Tarif Ongkir (Rp)
zona_a	Area Food Court & Lantai 1 Depan	3.000
zona_b	Area Lantai 1 Tengah & Tenants Kopi	4.000
zona_c	Area Lantai 1 Belakang & Outdoor	5.000
zona_d	Area Lantai 2 (Semua tenant)	5.000
eksternal_close	Luar Teras (Radius < 2km, eg. Mahakam Square)	10.000
eksternal_far	Luar Teras (Radius 2km - 5km)	15.000

Rule: Ongkir dihitung berdasarkan jarak Haversine dari titik UMKM (di dalam Teras) ke alamat customer. Jika customer dalam Teras Samarinda, pakai tarif zona. Jika di luar Teras, hitung jarak dari titik tengah Teras dan map ke eksternal_close atau eksternal_far.

6.2. State Machine & Aturan Pembatalan (Cancellation Rules)
Status orders.status bergerak satu arah, kecuali ke cancelled. Berikut aturan finansial jika terjadi pembatalan:

Trigger Cancellation
Kapan terjadi
Sanksi/Finansial
Alasan Logika
Customer Cancel	Status: pending atau confirmed	Rp 0 (Gratis, refund full items_total + tip)	Belum ada kurir yang terpakai.
Customer Cancel	Status: assigned (Kurir sudah menuju UMKM)	Rp 3.000 (Potong saldo customer, refund items_total + tip - 3000)	Kompensasi waktu & listrik kurir yang sudah di jalan.
Customer Cancel	Status: picked_up	Rp 3.000 + delivery_fee (Potong saldo customer, refund items_total + tip - 3000 - ongkir)	Barang sudah di tangan kurir, kurir harus mengembalikan barang. UMKM tidak kena ongkir.
Kurir Reject/Cancel	Status: assigned	Rp 0	Kurir menolak order di layar (fallback ke kurir lain).
Customer Reject (COD)	Status: in_transit / delivered_fail	Customer Tetap Bayar items_total + tip	Kurir sudah menjalankan tugas fisik. Customer menanggung kerugian karena tidak ada di alamat. UMKM tidak kena ongkir.
Admin Override	Status: delivered_fail / returned_to_umkm / damaged / wrong_item / incident	Sesuai keputusan admin (refund partial/full)	Kasus khusus yang butuh verifikasi manual.

Status Transition Diagram:
pending -> confirmed (UMKM confirm) -> searching_courier (dispatch trigger) -> assigned (kurir accept) -> picked_up (foto pickup) -> in_transit (start transit) -> delivered (foto delivery) -> SELESAI
  delivered: UMKM wallet debited delivery_fee. Kurir wallet credited base_pay + tip. items_total credited to UMKM (wallet) or held for settlement (COD).
pending -> cancelled (customer/admin cancel) -> refund items_total + tip to customer wallet
confirmed -> cancelled (customer/admin cancel) -> refund items_total + tip to customer wallet
searching_courier -> cancelled (auto-cancel 15 min / customer cancel) -> refund items_total + tip to customer wallet
assigned -> cancelled (customer cancel + penalty) -> refund items_total + tip - Rp 3000 to customer wallet
assigned -> searching_courier (kurir reject) -> fallback to next kurir
picked_up -> cancelled (customer cancel + penalty) -> refund items_total + tip - Rp 3000 - delivery_fee to customer wallet
in_transit -> delivered_fail (customer not found) -> refund items_total + tip (wallet) or customer pays (COD). UMKM NOT charged ongkir.
in_transit -> returned_to_umkm (kurir return) -> refund items_total + tip (wallet) or customer pays (COD). UMKM NOT charged ongkir.
in_transit -> damaged (barang rusak) -> full refund items_total + tip to customer. Kurir no base_pay. UMKM NOT charged ongkir.
in_transit -> incident (kurir kecelakaan) -> admin assign kurir baru. Both kurir get base_pay.
in_transit -> wrong_item (UMKM salah kirim) -> full refund items_total + tip. UMKM penalty Rp 5000. UMKM NOT charged ongkir.
delivered_fail -> cancelled (admin approve refund partial) -> partial refund per admin decision.

Implementasi DB: Jika ada potongan, sistem membuat record baru di wallet_transactions dengan type: 'debit', description: 'Penalti pembatalan order ECO-xxx'.

6.3. Alur Rekonkiliasi COD (Cash on Delivery)
Jika payment_method = customer_cod:

1. Customer order via aplikasi, pilih COD. Customer bayar cash ke kurir: items_total + tip_amount (NOT including ongkir).
2. Kurir mengantarkan barang ke alamat customer.
3. Di layar Kurir, setelah foto POD, muncul pilihan: "Uang Diterima Rp X?" (validasi: harus >= items_total + tip_amount).
4. Jika Ya -> orders.payment_status berubah jadi paid (Cash di tangan kurir).
5. Saat order delivered: UMKM wallet didebit delivery_fee (ongkir). Kurir wallet dikredit base_pay + tip_amount.
6. End of Shift: Kurir wajib datang ke Admin Pool, menyerahkan uang fisik (items_total + tip dari semua order COD).
7. Admin meng-input di Dashboard: "Setor Kas Kurir Budi: Rp 150.000".
8. Sistem mencocokkan dengan total expected. Jika cocok:
   - items_total dari setiap order dikredit ke wallet UMKM terkait.
   - tip_amount dikredit ke wallet kurir (sudah dikredit saat delivery, ini untuk reconciliation).
   - EcoKurir revenue = sum(delivery_fee) dari semua order (sudah dipotong dari UMKM wallet).
9. Jika cocok, status settlement berubah jadi matched. Jika ada selisih > Rp 5.000: flag shortage.
6.4. RESTful API Endpoints Contract
Base URL: https://api.ecokurir.id/api/v1
Authentication: Authorization: Bearer {sanctum_token} (Kurir/Customer) / HttpOnly Cookie (Web)
All list endpoints support: ?page=1&per_page=20&sort=created_at&order=desc
All error responses follow format in Section 9.1.

A. Authentication Module
POST /auth/customer/otp-request (Body: { "phone": "081234567890" }) -> Return: { "success": true, "data": { "expires_in": 300, "masked_phone": "0812-***-7890" } }
POST /auth/customer/otp-verify (Body: { "phone": "081234567890", "otp": "123456" }) -> Return: { "success": true, "data": { "user": {...}, "is_new": true } } (set HttpOnly cookie)
POST /auth/umkm/otp-request (Body: { "phone": "081234567890" }) -> Return: { "success": true, "data": { "expires_in": 300, "masked_phone": "0812-***-7890" } }
POST /auth/umkm/otp-verify (Body: { "phone": "081234567890", "otp": "123456" }) -> Return: { "success": true, "data": { "user": {...}, "must_change_password": false } } (set HttpOnly cookie)
POST /auth/kurir/login (Body: { "phone": "081234567890", "password": "xxx" }) -> Return: { "success": true, "data": { "user": {...}, "token": "xxx", "fcm_token_required": true } }
POST /auth/admin/login (Body: { "email": "admin@ecokurir.id", "password": "xxx" }) -> Return: { "success": true, "data": { "user": {...}, "requires_2fa": false } } (set HttpOnly cookie)
POST /auth/admin/2fa-verify (Body: { "code": "123456" }) -> Return: { "success": true } (complete 2FA login)
POST /auth/logout (Auth: All) -> Return: { "success": true } (revoke token/cookie)
POST /auth/fcm-token (Auth: Kurir) -> Body: { "fcm_token": "xxx", "device_info": "Samsung Galaxy A14" } -> Return: { "success": true }
POST /auth/change-password (Auth: All) -> Body: { "old_password": "xxx", "new_password": "xxx" } -> Return: { "success": true }
GET /auth/me (Auth: All) -> Return: { "success": true, "data": { "id", "name", "phone", "email", "role", "is_active" } }

B. Customer Module
GET /umkm (Auth: Customer) -> Return: { "success": true, "data": [{ "id", "shop_name", "zone_code", "floor", "description", "cover_photo_path", "is_open", "rating_avg", "rating_count", "estimated_delivery_min", "distance_km" }], "meta": {...} }. Filter: ?zone=zona_a&category=kuliner&is_open=true&search=warung
GET /umkm/{id} (Auth: Customer) -> Return: { "success": true, "data": { "id", "shop_name", "zone_code", "floor", "description", "cover_photo_path", "is_open", "operating_hours", "rating_avg", "rating_count", "total_orders" } }
GET /umkm/{id}/menu (Auth: Customer) -> Return: { "success": true, "data": [{ "id", "name", "description", "price", "category", "photo_path", "is_available", "is_featured", "sort_order" }] }. Filter: ?category=Makanan
GET /umkm/{id}/status (Public) -> Return: { "success": true, "data": { "is_open": true, "next_open": "08:00", "next_close": "22:00", "is_holiday": false } }
GET /customer/cart (Auth: Customer) -> Return: { "success": true, "data": { "umkm_id", "umkm_name", "items": [{ "menu_item_id", "name", "price", "quantity", "notes" }], "items_total" } } | Jika cart kosong: { "success": true, "data": null }
POST /customer/cart/add (Auth: Customer) -> Body: { "umkm_id": 5, "menu_item_id": 12, "quantity": 2, "notes": "Tidak pedas" } -> Jika cart sudah ada item dari UMKM berbeda -> return { "success": false, "error": { "code": "CART_UMKM_MISMATCH", "message": "Cart berisi item dari UMKM lain. Ganti cart?" } } -> Return: { "success": true, "data": { "umkm_id", "items_count", "items_total" } }
PATCH /customer/cart/{menu_item_id}/quantity (Auth: Customer) -> Body: { "quantity": 3 } -> Return: { "success": true, "data": { "items_total" } } | Jika quantity = 0 -> item dihapus dari cart
DELETE /customer/cart/{menu_item_id} (Auth: Customer) -> Return: { "success": true } | Jika cart kosong setelah delete -> return { "success": true, "data": null }
DELETE /customer/cart (Auth: Customer) -> Clear seluruh cart -> Return: { "success": true }
POST /orders (Auth: Customer) -> Body: { "umkm_id": 5, "items": [{ "menu_item_id": 12, "quantity": 2, "notes": "Tidak pedas" }], "delivery_address": "...", "lat": -0.4982, "lng": 117.1456, "payment_method": "customer_wallet", "tip_amount": 5000, "idempotency_key": "uuid-v4" } -> Backend calculates delivery_fee based on zone. Validates customer wallet balance >= items_total + tip_amount. Debits customer wallet. Creates order with status pending. Clears customer cart. -> Return: 201 Created { "success": true, "data": { "order_id", "order_code", "status", "items_total", "delivery_fee", "tip_amount", "grand_total", "customer_payable", "payment_method", "estimated_pickup_min", "created_at" } }
GET /orders (Auth: Customer) -> Return: { "success": true, "data": [{ "id", "order_code", "umkm_name", "status", "grand_total", "created_at", "rating" }], "meta": {...} }. Filter: ?status=active
GET /orders/{id} (Auth: Customer) -> Return: { "success": true, "data": { "id", "order_code", "umkm_name", "umkm_address", "items": [...], "items_total", "delivery_fee", "tip_amount", "grand_total", "payment_method", "payment_status", "status", "delivery_address", "kurir_name", "kurir_phone_masked", "kurir_motor_plate", "rating", "review", "proof_photos": [{ "type", "file_path" }], "timeline": [{ "status", "timestamp" }], "created_at" } }
POST /orders/{id}/rating (Auth: Customer) -> Body: { "stars": 5, "review": "Cepat!" } -> Return: { "success": true, "data": { "order_id", "rating", "review" } }
POST /orders/{id}/cancel (Auth: Customer) -> Return: { "success": true, "data": { "order_id", "status": "cancelled", "penalty_fee": 3000, "refund_amount": 32000 } }
GET /customer/addresses (Auth: Customer) -> Return: { "success": true, "data": [{ "id", "label", "address", "lat", "lng", "zone_code", "is_default" }] }
POST /customer/addresses (Auth: Customer) -> Body: { "label": "Kantor", "address": "...", "lat": -0.4982, "lng": 117.1456 } -> Return: 201 { "success": true, "data": { "id", "label", "address", "lat", "lng", "zone_code", "is_default" } }
PATCH /customer/addresses/{id} (Auth: Customer) -> Body: { "label": "Kantor Baru", "address": "..." } -> Return: { "success": true, "data": {...} }
DELETE /customer/addresses/{id} (Auth: Customer) -> Return: { "success": true }
POST /customer/addresses/{id}/set-default (Auth: Customer) -> Return: { "success": true }
POST /customer/addresses/detect-zone (Auth: Customer) -> Body: { "lat": -0.4982, "lng": 117.1456 } -> Return: { "success": true, "data": { "zone_code": "eksternal_close", "flat_rate": 10000, "distance_km": 1.2 } }
GET /customer/profile (Auth: Customer) -> Return: { "success": true, "data": { "name", "phone", "email", "default_address", "wallet_balance" } }
PATCH /customer/profile (Auth: Customer) -> Body: { "name": "Sinta Baru", "email": "sinta@email.com" } -> Return: { "success": true, "data": {...} }
GET /customer/wallet/balance (Auth: Customer) -> Return: { "success": true, "data": { "balance": 150000, "currency": "IDR" } }
GET /customer/wallet/transactions (Auth: Customer) -> Return: { "success": true, "data": [{ "id", "type", "amount", "description", "reference_type", "balance_after", "created_at" }], "meta": {...} }. Filter: ?type=credit&date_from=2024-05-01&date_to=2024-05-31
POST /customer/wallet/topup-request (Auth: Customer) -> Body: { "amount": 100000, "payment_method": "qris" } -> Return: { "success": true, "data": { "transaction_id": "WT-240520-001", "amount", "payment_method", "qris_string", "qris_image_url", "expires_at", "status": "pending" } }
POST /customer/wallet/topup-webhook (Auth: Public/Internal) -> Body: { "transaction_status": "settlement", "order_id": "WT-240520-001", "gross_amount": "100000", "signature_key": "xxx", "payment_type": "qris" } -> Verify signature (HMAC-SHA256 with secret key), check idempotency via payment_webhooks table -> Return: { "success": true } (200 OK, process heavy work via queue)

C. Order Module (UMKM & Kurir)
GET /umkm/orders (Auth: UMKM) -> Return: { "success": true, "data": [{ "id", "order_code", "customer_name_masked", "items_count", "items_total", "delivery_fee", "grand_total", "status", "payment_method", "created_at" }], "meta": {...} }. Filter: ?status=pending
PATCH /umkm/orders/{id}/confirm (Auth: UMKM) -> Return: { "success": true, "data": { "order_id", "status": "searching_courier", "message": "Order siap, mencari kurir terdekat..." } }
PATCH /umkm/orders/{id}/confirm-return (Auth: UMKM) -> Return: { "success": true, "data": { "order_id", "status": "returned_to_umkm" } }
GET /umkm/menu (Auth: UMKM) -> Return: { "success": true, "data": [{ "id", "name", "description", "price", "category", "photo_path", "is_available", "is_featured", "sort_order", "created_at" }], "meta": {...} }
POST /umkm/menu (Auth: UMKM) -> Body: multipart/form-data { "name": "Nasi Goreng", "price": 15000, "category": "Makanan", "description": "...", "photo": file, "is_featured": false } -> Return: 201 { "success": true, "data": { "id", "name", "price", "photo_path" } }
PATCH /umkm/menu/{id} (Auth: UMKM) -> Body: { "name": "...", "price": 18000, "is_available": true } -> Return: { "success": true, "data": {...} }
DELETE /umkm/menu/{id} (Auth: UMKM) -> Return: { "success": true } (soft delete: set deleted_at)
PATCH /umkm/menu/{id}/toggle (Auth: UMKM) -> Return: { "success": true, "data": { "id", "is_available": true } }
PATCH /umkm/settings (Auth: UMKM) -> Body: { "description": "...", "operating_hours": {...}, "is_open": true } -> Return: { "success": true, "data": {...} }
GET /umkm/settings (Auth: UMKM) -> Return: { "success": true, "data": { "shop_name", "description", "cover_photo_path", "operating_hours", "is_open", "phone", "email" } }
POST /umkm/holidays (Auth: UMKM) -> Body: { "date": "2024-05-25", "reason": "Libur Idul Fitri" } -> Return: 201 { "success": true, "data": { "id", "date", "reason" } }
DELETE /umkm/holidays/{id} (Auth: UMKM) -> Return: { "success": true }
GET /umkm/wallet/balance (Auth: UMKM) -> Return: { "success": true, "data": { "balance": 500000, "currency": "IDR" } }
GET /umkm/wallet/transactions (Auth: UMKM) -> Return: { "success": true, "data": [{ "id", "type", "amount", "description", "reference_type", "balance_after", "created_at" }], "meta": {...} }
POST /umkm/wallet/topup-request (Auth: UMKM) -> Body: { "amount": 100000, "payment_method": "qris" } -> Return same format as customer topup
POST /umkm/wallet/topup-webhook (Auth: Public/Internal) -> Same as customer webhook
GET /orders/{id} (Auth: UMKM/Kurir) -> Return: { "success": true, "data": { ...same as customer view + additional fields for kurir: "cod_amount_expected", "current_step", "customer_address_masked" } }
PATCH /orders/{id}/accept (Auth: Kurir) -> Return: { "success": true, "data": { "order_id", "status": "assigned", "assigned_at" } }
PATCH /orders/{id}/arrive-pickup (Auth: Kurir) -> Return: { "success": true, "data": { "order_id", "status": "assigned", "arrived_at" } }
POST /orders/{id}/proof-pickup (Auth: Kurir) -> Body: multipart/form-data { "photo": file } -> Return: { "success": true, "data": { "order_id", "status": "picked_up", "proof_url" } }
PATCH /orders/{id}/start-transit (Auth: Kurir) -> Return: { "success": true, "data": { "order_id", "status": "in_transit" } }
Order Delivered Financial Flow (Final):
1. Kurir upload foto delivery + input COD (jika COD).
2. Backend update order status ke delivered.
3. Backend debit delivery_fee dari UMKM wallet.
   - Jika UMKM wallet balance >= delivery_fee: normal debit.
   - Jika UMKM wallet balance < delivery_fee: wallet jadi negatif. Order tetap delivered (kurir sudah kerja). UMKM tidak bisa order baru sampai saldo positif (top up). Notifikasi ke UMKM: "Saldo Anda negatif. Silakan top up untuk melanjutkan layanan."
4. Backend credit items_total ke UMKM wallet (wallet payment) atau mark for settlement (COD).
5. Backend credit tip_amount + base_pay ke kurir wallet.
6. Create wallet_transactions records untuk semua pihak.
7. Notify customer: "Order ECO-xxx telah selesai. Beri rating!"
POST /orders/{id}/report-failure (Auth: Kurir) -> Body: multipart/form-data { "type": "customer_not_found", "photo": file, "notes": "..." } -> Return: { "success": true, "data": { "order_id", "status": "delivered_fail", "proof_url" } }
POST /orders/{id}/return-to-umkm (Auth: Kurir) -> Body: { "notes": "..." } -> Return: { "success": true, "data": { "order_id", "status": "returned_to_umkm" } }
POST /kurir/shift/start (Auth: Kurir) -> Body: { "motor_id": 1, "battery_start": 85 } -> Return: { "success": true, "data": { "shift_id", "motor_id", "battery_start", "started_at" } }
POST /kurir/shift/end (Auth: Kurir) -> Body: { "battery_end": 45, "notes": "" } -> Return: { "success": true, "data": { "shift_id", "battery_end", "total_orders", "total_cod_cash", "total_base_pay", "ended_at" } }
GET /kurir/shift/summary (Auth: Kurir) -> Return: { "success": true, "data": { "shift_id", "started_at", "total_orders", "total_cod_cash", "total_base_pay", "current_battery" } }
GET /kurir/wallet/balance (Auth: Kurir) -> Return: { "success": true, "data": { "balance": 50000, "total_earned_lifetime": 500000, "currency": "IDR" } }
POST /kurir/wallet/withdraw (Auth: Kurir) -> Body: { "amount": 100000, "bank_account": "BCA 1234567890", "bank_name": "BCA", "account_holder": "Budi" } -> Return: { "success": true, "data": { "payout_id", "amount", "status": "pending" } }
GET /kurir/payouts/history (Auth: Kurir) -> Return: { "success": true, "data": [{ "id", "type", "amount", "description", "status", "created_at" }], "meta": {...} }
GET /kurir/profile (Auth: Kurir) -> Return: { "success": true, "data": { "name", "phone", "motor_plate", "motor_brand", "battery", "online", "shift_started" } }
PATCH /kurir/profile (Auth: Kurir) -> Body: { "name": "Budi Baru" } -> Return: { "success": true, "data": {...} }

D. Admin Module
GET /admin/fleet/telemetry (Auth: Admin) -> Return: { "success": true, "data": { "kurir": [{ "id", "name", "plate", "battery", "online", "lat", "lng", "status", "shift_start", "orders_today" }], "total_online", "total_active_orders" } }
GET /admin/orders (Auth: Admin) -> Return: { "success": true, "data": [{ "id", "order_code", "customer_name", "umkm_name", "kurir_name", "status", "grand_total", "payment_method", "created_at" }], "meta": {...} }. Filter: ?status=active&date_from=...&date_to=...&kurir_id=...
PATCH /admin/orders/{id}/assign (Auth: Admin) -> Body: { "kurir_id": 3 } -> Return: { "success": true, "data": { "order_id", "status": "assigned", "kurir_id" } }
POST /admin/orders/{id}/override-failure (Auth: Admin) -> Body: { "new_status": "delivered", "reason": "Customer konfirmasi sudah terima" } -> Return: { "success": true, "data": { "order_id", "status": "delivered" } }
POST /admin/kurir (Auth: Admin) -> Body: { "name": "Budi", "phone": "0812...", "password": "temp123", "motor_plate": "KT 1234 AB", "motor_brand": "Volta" } -> Return: 201 { "success": true, "data": { "id", "name", "phone", "motor_plate" } }
PATCH /admin/kurir/{id} (Auth: Admin) -> Body: { "name": "...", "motor_plate": "..." } -> Return: { "success": true, "data": {...} }
POST /admin/kurir/{id}/reset-password (Auth: Admin) -> Return: { "success": true, "data": { "temporary_password": "xyz123" } }
POST /admin/kurir/{id}/force-logout (Auth: Admin) -> Return: { "success": true }
POST /admin/kurir/{id}/force-offline (Auth: Admin) -> Return: { "success": true, "data": { "kurir_id", "online": false } }
POST /admin/kurir/{id}/deactivate (Auth: Admin) -> Return: { "success": true }
GET /admin/umkm (Auth: Admin) -> Return: { "success": true, "data": [{ "id", "shop_name", "owner_name", "phone", "zone_code", "is_active", "total_orders_month", "rating_avg" }], "meta": {...} }
POST /admin/umkm/create (Auth: Admin) -> Body: { "name": "Warung Bu Rina", "phone": "0812...", "zone_code": "zona_a", "floor": 2, "category": "kuliner", "password": "temp123" } -> Return: 201 { "success": true, "data": { "id", "shop_name", "phone" } }
PATCH /admin/umkm/{id} (Auth: Admin) -> Body: { "zone_code": "zona_b", "category": "..." } -> Return: { "success": true, "data": {...} }
POST /admin/umkm/{id}/reset-password (Auth: Admin) -> Return: { "success": true, "data": { "temporary_password": "xyz123" } }
POST /admin/umkm/{id}/deactivate (Auth: Admin) -> Return: { "success": true }
GET /admin/customers (Auth: Admin) -> Return: { "success": true, "data": [{ "id", "name", "phone", "wallet_balance", "total_orders", "rating_given", "created_at" }], "meta": {...} }. Filter: ?negative_balance=true
GET /admin/logs (Auth: Admin) -> Return: { "success": true, "data": [{ "id", "user_name", "user_role", "action", "target_type", "target_id", "details", "ip_address", "created_at" }], "meta": {...} }. Filter: ?date_from=...&date_to=...&role=kurir&action=force_offline
POST /admin/settlement/verify (Auth: Admin) -> Body: { "kurir_id": 3, "shift_id": 12, "amount_actual": 150000, "notes": "" } -> Return: { "success": true, "data": { "settlement_id", "status": "matched", "difference": 0 } }
POST /admin/payout/approve (Auth: Admin) -> Body: { "payout_id": 45 } -> Return: { "success": true, "data": { "payout_id", "status": "approved" } }
POST /admin/payout/reject (Auth: Admin) -> Body: { "payout_id": 45, "reason": "Data rekening tidak valid" } -> Return: { "success": true, "data": { "payout_id", "status": "rejected" } }
POST /admin/refund/process (Auth: Admin) -> Body: { "order_id": 123, "amount": 50000, "reason": "Barang rusak saat pengiriman" } -> Return: { "success": true, "data": { "refund_id", "status": "pending", "requires_approval": true } }
POST /admin/refund/approve (Auth: Super Admin) -> Body: { "refund_id": 12 } -> Return: { "success": true, "data": { "refund_id", "status": "approved" } }
GET /admin/refunds (Auth: Admin) -> Return: { "success": true, "data": [{ "id", "order_code", "customer_name", "amount", "reason", "status", "requested_by", "created_at" }], "meta": {...} }. Filter: ?status=pending&date_from=...&date_to=...
GET /admin/motors (Auth: Admin) -> Return: { "success": true, "data": [{ "id", "plate_number", "brand", "battery", "status", "kurir_name" }], "meta": {...} }
POST /admin/motors (Auth: Admin) -> Body: { "plate_number": "KT 5678 CD", "brand": "Gesits" } -> Return: 201 { "success": true, "data": { "id", "plate_number", "brand" } }
PATCH /admin/motors/{id} (Auth: Admin) -> Body: { "status": "charging" } -> Return: { "success": true, "data": {...} }
GET /admin/zones (Auth: Admin) -> Return: { "success": true, "data": [{ "id", "zone_code", "zone_name", "flat_rate", "is_active" }] }
PATCH /admin/zones/{id} (Auth: Admin) -> Body: { "flat_rate": 5000 } -> Return: { "success": true, "data": {...} }
GET /admin/dashboard/stats (Auth: Admin) -> Return: { "success": true, "data": { "orders_today": 25, "revenue_today": 125000, "kurir_online": 2, "active_orders": 5, "failure_rate": 2.5, "umkm_balance_total": 5000000, "customer_balance_total": 3000000, "order_trend_7d": [{ "date", "count" }] } }
GET /admin/wallet/transactions (Auth: Admin) -> Return: { "success": true, "data": [{ "id", "user_type", "user_name", "type", "amount", "description", "created_at" }], "meta": {...} }. Filter: ?user_type=customer&type=credit&date_from=...

E. Notification Module (Semua Role)
GET /{role}/notifications (Auth: User) -> Return: { "success": true, "data": [{ "id", "type", "title", "body", "data", "is_read", "created_at" }], "meta": {...} }. Filter: ?is_read=false&page=1&per_page=20
GET /notifications/unread-count (Auth: User) -> Return: { "success": true, "data": { "count": 5 } }
PATCH /notifications/{id}/read (Auth: User) -> Return: { "success": true }
PATCH /notifications/read-all (Auth: User) -> Return: { "success": true }
DELETE /notifications/{id} (Auth: User) -> Return: { "success": true }

F. Upload Module
POST /upload/presign (Auth: All) -> Body: { "file_type": "pod_pickup", "order_id": 123, "mime_type": "image/jpeg", "file_size": 2048000 } -> Return: { "success": true, "data": { "upload_url": "https://s3...?X-Amz-Signature=...", "file_key": "pod/2024/05/20/123_pickup_1716624000_abc123.jpg", "expires_in": 300 } }
POST /upload/confirm (Auth: All) -> Body: { "file_key": "pod/2024/05/20/123_pickup_1716624000_abc123.jpg" } -> Return: { "success": true, "data": { "file_path": "pod/2024/05/20/123_pickup_1716624000_abc123.jpg" } }

G. Health & Monitoring
GET /health -> Return: { "status": "ok", "timestamp": "2024-05-20T10:30:00+08:00", "services": { "db": "ok", "redis": "ok", "storage": "ok" } }
GET /ready -> Return: 200 OK jika semua dependency siap, 503 jika tidak. Body: { "status": "ready" } or { "status": "not_ready", "failed_services": ["redis"] }

H. WebSocket Channels (Laravel Reverb)
Private Channel: private-order.{order_id}
Event: LocationUpdated (Payload: lat, lng, battery_percent)
Event: StatusUpdated (Payload: status baru, timestamp)
Event: OrderCancelled
Event: OrderFailed
Private Channel: private-customer.{customer_id}
Event: NewOrderCreated, CourierAssigned, OrderDelivered, LowBalanceAlert
Private Channel: private-umkm.{umkm_id}
Event: NewOrderFromCustomer, CourierPickedUp
Private Channel: private-admin.fleet
Event: CourierOffline

WebSocket Connection Lifecycle:
1. Connect: Client connects to WebSocket server after successful login. Auth via Sanctum cookie (web) or Bearer token (mobile).
2. Subscribe: Client subscribes to relevant channels based on role:
   - Customer: private-order.{order_id} (for each active order), private-customer.{customer_id}
   - UMKM: private-umkm.{umkm_id}, private-order.{order_id} (for active orders)
   - Kurir: private-order.{order_id} (for current order)
   - Admin: private-admin.fleet
3. Reconnect: If connection drops, client attempts reconnect with exponential backoff (1s, 2s, 4s, 8s, max 30s). Max 10 retries. After 10 failures, show "Connection lost" banner.
4. Heartbeat: Server sends ping every 30 seconds. Client responds with pong. If no pong received within 60 seconds, server disconnects client.
5. Disconnect: Client unsubscribes from all channels on logout. Server cleans up orphaned connections after 5 minutes of inactivity.
6. Offline handling: If client is offline, WebSocket events are NOT queued. Client fetches latest state via REST API when reconnecting.

Order Timeline Data Structure (returned in GET /orders/{id}):
[
  { "status": "pending", "label": "Pesanan Dibuat", "timestamp": "2024-05-20T10:50:00+08:00" },
  { "status": "confirmed", "label": "UMKM Konfirmasi", "timestamp": "2024-05-20T10:52:00+08:00" },
  { "status": "searching_courier", "label": "Mencari Kurir", "timestamp": "2024-05-20T10:52:00+08:00" },
  { "status": "assigned", "label": "Kurir Menuju UMKM", "timestamp": "2024-05-20T10:55:00+08:00" },
  { "status": "picked_up", "label": "Barang Diambil", "timestamp": "2024-05-20T11:00:00+08:00" },
  { "status": "in_transit", "label": "Mengantar ke Customer", "timestamp": "2024-05-20T11:02:00+08:00" },
  { "status": "delivered", "label": "Selesai", "timestamp": "2024-05-20T11:10:00+08:00" }
]
Timeline generated from order timestamps (confirmed_at, assigned_at, picked_up_at, delivered_at). Missing timestamps = status not yet reached. "Pesanan Dibuat" always present (created_at). "Mencari Kurir" timestamp = confirmed_at (same as confirmed).

Role-Based Routing & Auth Guards:
1. Public routes: /customer/login, /auth/*, /health, /ready, /umkm/{id}/status, webhook endpoints
2. Authenticated routes: All other routes require valid session/token
3. Role-based redirects:
   - Customer token -> can only access /customer/* routes. Redirect to /customer/home if accessing other role routes.
   - UMKM token -> can only access /umkm/* routes. Redirect to /umkm/dashboard.
   - Kurir token -> can only access /kurir/* routes. Redirect to /kurir/home.
   - Admin token -> can only access /admin/* routes. Redirect to /admin/dashboard.
4. Middleware: Laravel auth:sanctum + role check on every API request. Frontend route guards check role from /auth/me response.
5. Session expiry: 8 hours inactivity -> redirect to login with message "Sesi Anda telah berakhir".
6. Token refresh: Kurir app auto-refreshes token via silent re-login on 401 response.

File Upload Frontend Flow (POD Photos):
1. User selects photo from camera/gallery (max 5MB, .jpg/.png only).
2. Frontend calls POST /upload/presign with { "file_type": "pod_pickup", "order_id": 123, "mime_type": "image/jpeg", "file_size": 2048000 }.
3. Backend returns { "upload_url": "https://s3...?X-Amz-Signature=...", "file_key": "pod/2024/05/20/123_pickup_xxx.jpg", "expires_in": 300 }.
4. Frontend uploads file directly to S3 using PUT request to upload_url with Content-Type: image/jpeg.
5. On success (HTTP 200), frontend calls POST /upload/confirm with { "file_key": "pod/2024/05/20/123_pickup_xxx.jpg" }.
6. Backend validates file exists in S3, returns { "file_path": "pod/2024/05/20/123_pickup_xxx.jpg" }.
7. Frontend submits file_path to order endpoint (proof-pickup or proof-delivered).
8. Error handling: If upload fails, show "Gagal upload foto. Coba lagi." Retry button available.

Map Rendering Spec (Customer Tracking CS-04, Admin Live Map AD-01):
- Library: Mapbox GL JS (React Web), mapbox_gl (Flutter)
- Center: Teras Samarinda (-0.502, 117.153), zoom level 15
- Customer tracking: Single kurir marker (animated, moves every 3 seconds via WebSocket). Route line from UMKM to customer (dashed, sage-deep color).
- Admin live map: Multiple kurir markers (color-coded by battery: green >50%, yellow 20-50%, red <20%). Cluster markers if zoomed out.
- Marker: Custom SVG icon (motorcycle for kurir, pin for UMKM/customer).
- Fallback: If Mapbox fails to load, show static map image with text coordinates.

QRIS Display Spec (Customer Wallet CS-07, UMKM Wallet UM-05):
- After topup request, display QRIS code as image from qris_image_url.
- Below image: "Scan QRIS ini menggunakan aplikasi e-wallet atau mobile banking Anda."
- Timer countdown: "Berlaku hingga {expires_at}" (15 minutes from creation).
- Auto-check status: Poll GET /customer/wallet/balance every 5 seconds. If balance increases -> show "Pembayaran berhasil! Saldo telah bertambah." -> redirect to wallet page.
- If expired: Show "QRIS telahหมดอายุ. Silakan buat permintaan topup baru." + tombol "Buat Topup Baru".
json

{
  "event": "CourierOffline",
  "data": {
    "kurir_id": 3,
    "kurir_name": "Budi",
    "motor_plate": "KT 1234 AB",
    "reason": "low_battery",
    "battery_percent": 18,
    "last_location": { "lat": -0.502, "lng": 117.153 },
    "timestamp": "2024-05-20T11:00:00+08:00"
  }
}

[SECTION 7] CI/CD & DEPLOYMENT STRATEGY
1. Environment Setup
Environment
Purpose
URL Pattern
Access
local
Development
localhost
Developer
staging
QA & UAT
staging.ecokurir.id
Internal Team
production
Live
api.ecokurir.id, app.ecokurir.id
Public

2. Server OS & Base Configuration
- OS: Ubuntu 22.04 LTS (Jammy Jellyfish)
- PHP: 8.3 (ondrej/php PPA)
- Node.js: 20 LTS (for React build)
- PostgreSQL: 16
- Redis: 7
- NGINX: 1.24
- Supervisor: 4.2
- Certbot: latest (snap)
- Docker: 24+ (optional, for local dev)

3. Docker / Local Development (docker-compose.yml)
Services: app (Laravel PHP-FPM), web (NGINX), db (PostgreSQL 16), redis (Redis 7), mailhog (local email testing), minio (local S3). Volumes: db data, redis data, minio data, app source (bind mount for hot reload). Network: backend (internal). Ports: 8080 (NGINX), 5432 (PostgreSQL), 6379 (Redis), 8025 (Mailhog UI), 9000 (MinIO). Docker Compose v2. Local dev command: `docker compose up -d`.

4. NGINX Configuration
- Reverse proxy to PHP-FPM (fastcgi_pass 127.0.0.1:9000)
- WebSocket upgrade: map $http_upgrade $connection_upgrade; proxy_pass to Reverb (port 6001)
- SSL termination: listen 443 ssl http2; ssl_certificate /etc/letsencrypt/live/api.ecokurir.id/fullchain.pem; ssl_certificate_key /etc/letsencrypt/live/api.ecokurir.id/privkey.pem; ssl_protocols TLSv1.2 TLSv1.3; ssl_ciphers HIGH:!aNULL:!MD5
- Security headers: add_header Strict-Transport-Security, X-Content-Type-Options, X-Frame-Options, Content-Security-Policy, Referrer-Policy, Permissions-Policy
- Rate limiting at proxy level: limit_req_zone $binary_remote_addr zone=api:10m rate=10r/s; limit_req zone=api burst=20 nodelay
- Static assets: expires 1y; add_header Cache-Control "public, immutable"
- Gzip: gzip on; gzip_types text/css application/javascript application/json image/svg+xml
- Client max body size: 10m (for photo uploads)

5. CI/CD Pipeline (GitHub Actions)
Stages:
  - Lint & Test: php artisan test, flutter analyze, flutter test, npm run lint
  - Build: flutter build apk/ipa, npm run build (React), composer install --no-dev
  - Deploy Staging: Auto-deploy on push to develop branch via SSH/Deployer
  - Deploy Production: Manual approval, deploy on push to main branch
Rollback Strategy: Setiap deployment menyimpan artifact. Rollback via git revert + redeploy artifact sebelumnya.
Migration Lock: php artisan migrate:fresh --seed di staging. Di production, gunakan --force dengan single-runner (only_one_at_a_time: true di scheduler).

6. SSL Certificate Management
- Provider: Let's Encrypt via Certbot
- Auto-renewal: cron job `0 0 * * 0 certbot renew --quiet --deploy-hook "systemctl reload nginx"`
- Staging: Cloudflare origin certificate (valid 15 years, managed by Cloudflare)
- HSTS: Strict-Transport-Security: max-age=31536000; includeSubDomains; preload

7. DNS Configuration
- api.ecokurir.id: A record -> load balancer IP (Cloudflare proxy enabled)
- app.ecokurir.id: A record -> load balancer IP (Cloudflare proxy enabled)
- ws.ecokurir.id: CNAME -> api.ecokurir.id (WebSocket subdomain)
- staging.ecokurir.id: A record -> staging server IP (Cloudflare proxy enabled)
- Cloudflare: SSL mode Full (strict), Always Use HTTPS, Auto Minify (JS/CSS), Brotli compression

8. CDN Configuration (Cloudflare)
- Cache static assets: JS, CSS, images, fonts -> Cache-Control: public, max-age=31536000, immutable
- Cache HTML pages: Bypass cache (dynamic content)
- Purge strategy: Full cache purge after each React build deploy (via Cloudflare API in CI/CD)
- Asset versioning: Vite build adds hash to filenames (app-abc123.js)
- Zone settings: HTTP/2, HTTP/3, TLS 1.3, Brotli, Rocket Loader off (React compatibility)

9. Redis Persistence Strategy
- RDB snapshot: save 900 1, save 300 10, save 60 10000
- AOF: appendonly yes, appendfsync everysec
- Max memory: 1gb (eviction policy: allkeys-lru for cache keys, GPS keys have explicit TTL)
- Password: requirepass (strong password, stored in .env)
- Backup: Redis RDB file included in daily server backup

10. Database Connection Pool Configuration
- PHP-FPM: pm.max_children = 20, pm.start_servers = 5, pm.min_spare_servers = 3, pm.max_spare_servers = 10
- Laravel DB pool: DB_POOL_SIZE=20 (per worker process)
- Queue workers: 2 default + 2 gps + 1 photos + 1 dispatch = 6 worker processes x 5 connections each = 30 connections
- Reverb: 5 connections
- Total estimated: 20 (PHP-FPM) + 30 (workers) + 5 (Reverb) = 55 connections
- PostgreSQL max_connections: 100 (leaves 45 for maintenance, monitoring, admin access)
- PgBouncer: Enable if > 5 app servers (transaction pooling mode, pool_size = 20)

11. PHP-FPM Tuning
- pm = dynamic
- pm.max_children = 20 (based on 4GB RAM: 4096MB / 200MB per process = ~20)
- pm.max_requests = 500 (recycle processes to prevent memory leaks)
- request_terminate_timeout = 60s
- php_value[memory_limit] = 256M
- php_value[upload_max_filesize] = 10M
- php_value[post_max_size] = 10M

12. Cron Server Specification
- Laravel scheduler runs on PRIMARY app server only (not both)
- Prevent duplicate: `->withoutOverlapping()` on all scheduled commands
- Cron entry: `* * * * * cd /var/www && php artisan schedule:run >> /dev/null 2>&1`

13. Infrastructure Requirements
Resource
Spec
Quantity
Notes
App Server
2 vCPU, 4GB RAM
2
Laravel PHP-FPM + Reverb
Database
PostgreSQL 16, 20GB SSD
1
Daily automated backup, encrypted
Redis
1 vCPU, 2GB RAM
1
Cache + Queue + WebSocket, persistence enabled
Object Storage
MinIO / S3
1
POD Photos, Motor Docs, SSE-S3 encryption
Load Balancer
NGINX
1
SSL via Let's Encrypt, auto-renewal
CDN
Cloudflare
1
Static assets, WAF, DDoS protection

14. Staging-to-Production Promotion
- Staging: auto-deploy on push to `develop` branch
- Production: manual approval required in GitHub Actions
- Pre-production checklist: run full test suite, check migration compatibility, verify env vars
- Tag-based deployment: production deploys from git tags (v1.0.0, v1.0.1)
- Blue-green deployment: deploy to secondary server, health check, switch NGINX upstream

[SECTION 8] MONITORING & LOGGING
1. Application Logging
- Level: error, warning, info, debug (debug only di staging/local)
- Channel: daily log rotation (max 14 days), dikirim ke centralized log (Opsional: Papertrail/Logstash)
- Format: JSON structured log {timestamp, level, message, context, user_id, request_id}

2. Key Metrics to Monitor
Metric
Threshold
Alert Channel
Order Failure Rate
> 5% per jam
WhatsApp + Email
WebSocket Disconnect Rate
> 10% active connections
Slack/Email
Database Query Time (p95)
> 500ms
Slack
Redis Memory Usage
> 80%
Slack
Disk Storage (POD Photos)
> 85%
Email
API Response Time (p95)
> 1s
Slack

3. Health Check Endpoints
- GET /health -> Return {"status": "ok", "timestamp": "...", "services": {"db": "ok", "redis": "ok", "storage": "ok"}}
- GET /ready -> Return 200 jika semua dependency siap, 503 jika tidak
- Uptime monitoring: Ping health endpoint setiap 1 menit (UptimeRobot/Better Stack)

[SECTION 9] API STANDARDS
1. Error Response Format
json

{
  "success": false,
  "error": {
    "code": "INSUFFICIENT_BALANCE",
    "message": "Saldo UMKM tidak mencukupi untuk order ini.",
    "details": {
      "required": 5000,
      "available": 2000
    }
  }
}

Error Codes:
Code
HTTP Status
Description
VALIDATION_ERROR
422
Input validation gagal
UNAUTHORIZED
401
Token tidak valid/expired
FORBIDDEN
403
User tidak punya akses
NOT_FOUND
404
Resource tidak ditemukan
INSUFFICIENT_BALANCE
402
Saldo tidak cukup
ORDER_STATE_INVALID
409
Transisi status order tidak valid
RATE_LIMIT_EXCEEDED
429
Terlalu banyak request
INTERNAL_ERROR
500
Server error
CART_UMKM_MISMATCH
409
Cart berisi item dari UMKM lain

2. Pagination & Filtering Standard
- Query params: ?page=1&per_page=20&sort=created_at&order=desc
- Response envelope:
json

{
  "success": true,
  "data": [...],
  "meta": {
    "current_page": 1,
    "per_page": 20,
    "total": 150,
    "last_page": 8
  }
}

- Max per_page: 100

3. Webhook Security (Payment Gateway Callback)
- Signature Verification: Validasi X-Signature header menggunakan HMAC-SHA256 dengan secret key dari payment gateway
- Idempotency: Cek reference_id di wallet_transactions sebelum memproses topup, abaikan jika sudah ada record dengan reference_id sama
- Retry Logic: Payment gateway akan retry jika response bukan 200. Backend harus return 200 secepat mungkin setelah validasi sukses, proses bisnis berat jalankan via queue

[SECTION 10] DEVELOPMENT CONVENTIONS
1. Naming Conventions
- Database: snake_case (orders, wallet_transactions)
- Models: PascalCase singular (Order, WalletTransaction)
- Controllers: PascalCase plural (OrdersController, WalletController)
- API Routes: kebab-case (/orders, /wallet/topup-request)
- Events: PascalCase past tense (OrderCreated, BatteryUpdated)

2. Git Workflow
- main: Production-ready code
- develop: Integration branch
- feature/<name>: Feature branches, merge via PR ke develop
- hotfix/<name>: Emergency fix, merge ke main + develop
- Commit message: Conventional Commits (feat:, fix:, chore:, docs:)

3. Code Quality Gates
- PHP: PHPStan level 5+, PHP CS Fixer
- Flutter: flutter analyze, dart format
- React: ESLint + Prettier
- Minimum test coverage: 60% untuk core modules (Order, Wallet, Dispatch)

[SECTION 11] PUSH NOTIFICATION STRATEGY
1. Provider: Firebase Cloud Messaging (FCM)
2. FCM Authentication: Use Firebase Service Account JSON (NOT legacy server key). Store as FCM_SERVICE_ACCOUNT_JSON in .env. Use kreait/laravel-firebase package.
3. FCM Token Management:
   - Kurir login -> Flutter kirim FCM token ke backend via POST /auth/fcm-token
   - Backend simpan di tabel user_fcm_tokens (lihat Section 3 untuk schema)
   - Kurir logout -> Hapus token dari database
   - Token bisa expired -> Backend handle 404/410 dari FCM dengan menghapus token invalid
   - Token refresh: Flutter refresh token on app resume + every 24 hours via WorkManager
   - Max 2 tokens per user (primary device + backup)

4. FCM Payload Structure (Full JSON):
{
  "token": "{fcm_token}",
  "notification": {
    "title": "Order Baru!",
    "body": "Warung Bu Rina -> Zona A, Rp 3.000",
    "android": {
      "notification": {
        "channel_id": "order_notifications",
        "priority": "high",
        "sound": "default",
        "icon": "ic_notification"
      }
    },
    "apns": {
      "payload": {
        "aps": {
          "sound": "default",
          "badge": 1
        }
      }
    }
  },
  "data": {
    "type": "new_order",
    "order_id": "123",
    "order_code": "ECO-240520-001",
    "click_action": "FLUTTER_NOTIFICATION_CLICK"
  }
}

5. Notification Channels (Android):
- order_notifications: high priority, sound enabled (for new orders, assignments)
- status_notifications: normal priority, sound enabled (for status updates)
- system_notifications: normal priority, silent (for low battery, system alerts)

6. Notification Priority: high untuk order baru, normal untuk status update
7. Fallback: Jika FCM gagal kirim, simpan sebagai in-app notification di tabel notifications
8. FCM Topic Subscription: Kurir subscribe ke topic "kurir_{id}" untuk broadcast messages dari admin

[SECTION 12] OFFLINE HANDLING (FLUTTER APP)
1. Scenario: Kurir kehilangan koneksi saat menjalankan order
   - Local Queue: Semua action (status update, foto, GPS) disimpan di SQLite lokal via drift/hive
   - Auto-Sync: Saat koneksi kembali, kirim semua queued action secara berurutan berdasarkan timestamp
   - Conflict Resolution: Backend adalah source of truth. Jika status di server sudah berubah, tolak action lama dan sync status terbaru ke app

2. Scenario: Kurir offline saat order baru masuk
   - Server timeout 30 detik -> fallback ke kurir berikutnya
   - Notifikasi tetap dikirim, akan muncul saat kurir online kembali

3. Offline UI Indicator:
   - Banner merah "No Connection - Actions will be queued" di bagian atas layar
   - GPS tracking otomatis pause, resume saat online
   - Action button tetap clickable, tapi status berubah "Queued" sampai berhasil sync

4. Max Queue Size: 50 actions. Jika penuh, tolak action baru dan minta kurir sync manual

5. Maps Offline Fallback (Kurir):
   - Flutter app download offline map tiles untuk area Teras Samarinda (radius 5km)
   - Jika no connection: tampilkan offline map + koordinat tujuan (text-based navigation)
   - GPS tetap jalan (native GPS tidak butuh internet), tapi tidak bisa update ke server
   - Action queue: semua action disimpan lokal, sync saat online kembali

[SECTION 13] ENVIRONMENT VARIABLES
1. Backend (.env Laravel):
Variable
Required
Description
APP_KEY
Yes
Laravel encryption key
APP_ENV
Yes
local/staging/production
APP_DEBUG
Yes
true/false
DB_HOST
Yes
PostgreSQL host
DB_PORT
Yes
5432
DB_DATABASE
Yes
Database name
DB_USERNAME
Yes
DB user
DB_PASSWORD
Yes
DB password
REDIS_HOST
Yes
Redis host
REDIS_PORT
Yes
6379
REDIS_PASSWORD
No
Redis password (if any)
FCM_SERVICE_ACCOUNT_JSON
Yes
Firebase service account JSON (base64 encoded)
MINIO_ENDPOINT
Yes
S3/MinIO endpoint
MINIO_ACCESS_KEY
Yes
S3 access key
MINIO_SECRET_KEY
Yes
S3 secret key
MINIO_BUCKET
Yes
Bucket name
MINIO_USE_SSL
Yes
true/false
WA_OTP_API_KEY
Yes
WhatsApp OTP provider key
WA_OTP_API_URL
Yes
WhatsApp OTP provider URL
PAYMENT_GATEWAY_KEY
Yes
Midtrans server key
PAYMENT_GATEWAY_ENV
Yes
sandbox/production
REVERB_APP_ID
Yes
Laravel Reverb app ID
REVERB_APP_KEY
Yes
Laravel Reverb key
REVERB_APP_SECRET
Yes
Laravel Reverb secret
TERAS_CENTER_LAT
Yes
-0.502 (koordinat pusat Teras)
TERAS_CENTER_LNG
Yes
117.153 (koordinat pusat Teras)
MAPBOX_ACCESS_TOKEN
Yes
Mapbox API key

2. Flutter (lib/config/env.dart):
Variable
Description
API_BASE_URL
Backend API base URL
FCM_SENDER_ID
Firebase project sender ID
MAPBOX_ACCESS_TOKEN
Mapbox API key

3. React Web (.env):
Variable
Description
VITE_API_BASE_URL
Backend API base URL
VITE_WEBSOCKET_HOST
Reverb WebSocket host
VITE_WEBSOCKET_PORT
Reverb WebSocket port
VITE_MAPBOX_TOKEN
Mapbox API key

[SECTION 14] BACKUP & DISASTER RECOVERY
1. Backup Schedule:
Resource
Frequency
Retention
Location
PostgreSQL
Daily (02:00 WITA)
30 hari
S3 Glacier + Local
PostgreSQL WAL
Continuous
7 hari
Replica server
MinIO/S3 Photos
Weekly snapshot
90 hari
Cross-region replica
.env & Config
Setiap perubahan
Versioned
Git private repo

2. RPO (Recovery Point Objective): 1 jam (max data loss)
3. RTO (Recovery Time Objective): 4 jam (max downtime)
4. Restore Procedure:
   - Database: pg_restore dari backup terbaru -> apply WAL logs hingga titik terakhir
   - S3/MinIO: Restore dari snapshot cross-region
   - App: Re-deploy dari git tag terakhir yang stabil
5. Backup Verification: Test restore ke staging environment setiap 2 minggu sekali
6. Backup Encryption: PostgreSQL backups encrypted dengan AES-256 sebelum upload ke S3 Glacier. S3 bucket: block public access, encryption at rest (SSE-S3), versioning enabled.

[SECTION 15] THIRD-PARTY SERVICES
Provider decisions (final):
- Payment Gateway: **Midtrans** (most popular in Indonesia, QRIS support, good SDK, sandbox mode)
- Maps: **Mapbox** (free tier 50k/month, better pricing than Google, offline support for Flutter)
- WhatsApp OTP: **Fonnte** (local Indonesian provider, cheapest, simple API)
- Email: **Resend** (free tier 3k/month, good deliverability)
- Error Tracking: **Sentry** (free tier 5k events/month, Laravel + Flutter support)

Service
Purpose
Provider
Estimated Cost
WhatsApp OTP
Kirim kode OTP ke UMKM/Customer
Fonnte
Rp 250/message
Payment Gateway
QRIS Top Up UMKM/Customer
Midtrans
0.7% per transaksi
Maps API
Routing, Geocoding, Map Display
Mapbox
Free tier 50k/mo, then $5/50k
Push Notification
FCM ke Kurir
Firebase (Google)
Free
SMS Fallback
OTP fallback jika WA gagal
Fonnte (SMS)
Rp 350/SMS
Email Service
Invoice & notification
Resend
Free tier 3k/mo
Error Tracking
Monitor crash & bug
Sentry
Free tier 5k events/mo

SMS Fallback Trigger: Jika WA OTP gagal terkirim (Fonnte return error) ATAU tidak ada OTP verify dalam 60 detik setelah request -> otomatis kirim SMS dengan OTP yang sama. Max 1 SMS fallback per request.

Midtrans Integration Details:
- Sandbox URL: https://app.sandbox.midtrans.com
- Production URL: https://app.midtrans.com
- Server Key: stored in PAYMENT_GATEWAY_KEY (.env)
- Client Key: embedded in frontend for QRIS display
- Switch: PAYMENT_GATEWAY_ENV=sandbox|production di .env
- Webhook signature verification: HMAC-SHA256 with server key, compare with signature_key in payload
- Webhook payload: { "transaction_status": "settlement", "order_id": "WT-xxx", "gross_amount": "100000", "payment_type": "qris", "signature_key": "hmac-sha256-hash", "transaction_time": "2024-05-20 10:00:00" }
- QRIS expiry: 15 menit (default Midtrans). Jika expired, customer request new topup -> generate new QRIS
- Idempotency: cek payment_webhooks table dengan external_id sebelum proses

Fonnte WhatsApp OTP Details:
- API URL: https://api.fonnte.com/sendmsg
- API Key: stored in WA_OTP_API_KEY (.env)
- Request: { "target": "081234567890", "message": "Kode OTP EcoKurir: 123456. Berlaku 5 menit.", "countryCode": "62" }
- OTP format: 6 digit numeric, random
- OTP expiry: 5 menit
- Max attempts: 3 request per jam, 5 verify attempts per session

Mapbox Integration Details:
- SDK: mapbox_gl (Flutter), mapbox-gl-js (React)
- Geocoding: GET https://api.mapbox.com/geocoding/v5/mapbox.places/{query}.json?access_token={token}
- Reverse geocoding: GET https://api.mapbox.com/geocoding/v5/mapbox.places/{lng},{lat}.json?access_token={token}
- Directions: GET https://api.mapbox.com/directions/v5/mapbox/driving/{start};{end}?access_token={token}&geometries=geojson
- Offline maps (Flutter): download tile region untuk area Teras Samarinda (radius 5km dari pusat)
- Geocoding fallback: jika Mapbox down, gunakan koordinat manual input + zone detection via Haversine dari pusat Teras

API Key Rotation Policy:
- Payment Gateway, Maps, FCM, WA OTP: rotation setiap 90 hari
- Process: generate new key -> update .env -> deploy -> verify -> revoke old key
- Staging keys separate from production keys
- Store in CI/CD secrets (GitHub Actions), not in code

[SECTION 16] DATA RETENTION POLICY
Data Type
Retention Period
Action After Expire
GPS Logs (Redis)
24 jam
Auto-expire via Redis TTL
GPS Logs (PostgreSQL - checkpoint)
90 hari
Soft delete, archive ke cold storage
POD Photos (MinIO/S3)
1 tahun
Move ke Glacier, delete setelah 2 tahun
Order Records
3 tahun
Archive, tidak boleh dihapus (audit trail)
Wallet Transactions
Permanent
Tidak boleh dihapus (financial record)
OTP Sessions
7 hari
Hard delete
Battery Logs
1 tahun
Archive
Chat/Notification Logs
30 hari
Hard delete
Kurir Shift Records
2 tahun
Archive
Activity Logs
90 hari
Hard delete via scheduled command
Payment Webhooks
1 tahun
Archive

[SECTION 17] ADMIN USER MANAGEMENT
1. Admin Roles:
Role
Permissions
super_admin
Full access: fleet, finance, user management, system config, 2FA required
operator
Fleet monitoring, order management, cash settlement
finance
Wallet transactions, cash settlement, export reports

2. User Management Features (Admin Panel):
   - Create/Edit/Deactivate user (kurir & UMKM)
   - Reset password kurir (generate temporary password)
   - Revoke FCM token (force logout device)
   - Force offline kurir (emergency scenario)
   - View user activity log (login history, order history)

3. Admin Authentication:
   - Login via email + password (bukan OTP)
   - 2FA TOTP untuk super_admin: Google Authenticator / Authy. Setup: admin scan QR code -> simpan secret di database (encrypted) -> verify 6-digit code. Backup codes: 5x, disimpan hashed (bcrypt), satu kali pakai.
   - Session timeout: 8 jam inactivity
   - Password policy: min 8 chars, 1 uppercase, 1 number, 1 special char
   - CSRF: XSRF-TOKEN cookie + X-XSRF-TOKEN header, rotation 30 menit

[SECTION 18] DATABASE MIGRATION & SEEDING STRATEGY
1. Migration Conventions:
   - File naming: YYYY_MM_DD_HHMMSS_create_<table_name>.php
   - Setiap migration harus punya down() method yang valid
   - Destructive changes (drop column/table) harus via 2-step migration: deprecated dulu, baru drop di release berikutnya
   - Production migration dijalankan via CI/CD dengan manual approval

2. Deployment Migration Flow:
   - Staging: php artisan migrate --force (auto)
   - Production: php artisan migrate --force (setelah approval, dalam maintenance mode)
   - Rollback: php artisan migrate:rollback --step=1
   - Migration Lock: single-runner di production (only_one_at_a_time: true)

3. Seed Data (DatabaseSeeder):
   - delivery_zones: 6 zona default (zona_a-d, eksternal_close, eksternal_far)
   - users: 1 super_admin default (email: admin@ecokurir.id)
   - motors: 3 motor listrik dummy untuk development
   - umkm_profiles: 5 UMKM dummy untuk testing

4. Schema Change Approval Process:
   - Developer buat migration di branch feature
   - Review di PR: cek backward compatibility
   - Test di staging dengan data production-like
   - Approve -> merge -> deploy ke production

[SECTION 19] RATE LIMITING
1. Global Rate Limit (Laravel Sanctum/Throttle):
Endpoint Group
Limit
Window
Notes
Auth (OTP request)
3 requests
1 hour
Per phone number
Auth (OTP verify)
5 attempts
5 minutes
Per phone number
Auth (Login)
10 attempts
15 minutes
Per IP
Order Creation
30 requests
1 minute
Per UMKM
GPS Tracking
20 requests
1 minute
Per Kurir (1 per 3 detik = ~20/menit)
File Upload
10 requests
1 minute
Per user
Wallet Topup
5 requests
5 minutes
Per UMKM
Admin Endpoints
60 requests
1 minute
Per admin
General API
120 requests
1 minute
Per IP
Cart Operations
60 requests
1 minute
Per customer

2. Rate Limit Response (HTTP 429):
json

{
  "success": false,
  "error": {
    "code": "RATE_LIMIT_EXCEEDED",
    "message": "Too many requests. Please try again in 45 seconds.",
    "details": {
      "retry_after": 45,
      "limit": 30,
      "window": "1 minute"
    }
  }
}

3. Headers pada setiap response:
   - X-RateLimit-Limit: 30
   - X-RateLimit-Remaining: 25
   - X-RateLimit-Reset: 1716624000 (Unix timestamp)
   - Retry-After: 45 (hanya saat 429)

[SECTION 20] FILE UPLOAD SPECIFICATIONS
1. POD Photos (Proof of Delivery):
Property
Value
Max File Size
5 MB per foto
Allowed Types
image/jpeg, image/png
Compression
JPEG quality 80%, resize max 1920px width/height
EXIF Handling
Strip ALL EXIF metadata (termasuk GPS) sebelum save
Naming Convention
{order_id}_{type}_{timestamp}_{random_hash}.jpg
Storage Path
s3://bucket/pod/{year}/{month}/{day}/
Retention
1 tahun active, 1 tahun Glacier

2. Motor Maintenance Photos:
Property
Value
Max File Size
5 MB
Allowed Types
image/jpeg, image/png
Compression
JPEG quality 80%, resize max 1920px
Naming Convention
{motor_id}_{timestamp}_{random_hash}.jpg
Storage Path
s3://bucket/maintenance/{year}/{month}/

3. Upload Flow:
   - Client request pre-signed URL dari backend (POST /upload/presign)
   - Backend generate pre-signed URL via MinIO/S3 SDK (valid 5 menit)
   - Client upload langsung ke S3 menggunakan pre-signed URL
   - Client konfirmasi upload ke backend (POST /upload/confirm)
   - Backend validasi file exists, jalankan EXIF strip via queue worker
   - Simpan file_path ke database

4. Pre-signed Upload Response:
json

{
  "success": true,
  "data": {
    "upload_url": "https://s3...?X-Amz-Signature=...",
    "file_key": "pod/2024/05/20/123_pickup_1716624000_abc123.jpg",
    "expires_in": 300
  }
}

[SECTION 21] WEBSOCKET PAYLOAD SCHEMAS
1. Channel: private-order.{order_id}
Event: LocationUpdated
json

{
  "event": "LocationUpdated",
  "data": {
    "kurir_id": 3,
    "lat": -0.502134,
    "lng": 117.153456,
    "battery_percent": 67,
    "speed_kmh": 15,
    "timestamp": "2024-05-20T10:30:00+08:00"
  }
}

Event: StatusUpdated
json

{
  "event": "StatusUpdated",
  "data": {
    "order_id": 123,
    "order_code": "ECO-240520-001",
    "old_status": "assigned",
    "new_status": "picked_up",
    "kurir_id": 3,
    "kurir_name": "Budi",
    "timestamp": "2024-05-20T10:35:00+08:00",
    "proof_photo_url": "https://s3.../pod/..."
  }
}

Event: OrderCancelled
json

{
  "event": "OrderCancelled",
  "data": {
    "order_id": 123,
    "order_code": "ECO-240520-001",
    "cancelled_by": "umkm",
    "reason": "Pelanggan berubah pikiran",
    "penalty_fee": 3000,
    "timestamp": "2024-05-20T10:32:00+08:00"
  }
}

Event: OrderFailed
json

{
  "event": "OrderFailed",
  "data": {
    "order_id": 123,
    "order_code": "ECO-240520-001",
    "failure_type": "customer_not_found",
    "new_status": "delivered_fail",
    "kurir_id": 3,
    "proof_photo_url": "https://s3.../pod/...",
    "timestamp": "2024-05-20T10:45:00+08:00"
  }
}

2. Channel: private-customer.{customer_id}
Event: NewOrderCreated
json

{
  "event": "NewOrderCreated",
  "data": {
    "order_id": 124,
    "order_code": "ECO-240520-002",
    "umkm_name": "Warung Bu Rina",
    "items_total": 35000,
    "delivery_fee": 10000,
    "status": "pending",
    "timestamp": "2024-05-20T10:40:00+08:00"
  }
}

Event: CourierAssigned
json

{
  "event": "CourierAssigned",
  "data": {
    "order_id": 124,
    "order_code": "ECO-240520-002",
    "kurir_id": 3,
    "kurir_name": "Budi",
    "kurir_phone_masked": "0812-XXXX-3456",
    "motor_plate": "KT 1234 AB",
    "estimated_arrival": "25 menit",
    "timestamp": "2024-05-20T10:41:00+08:00"
  }
}

Event: LowBalanceAlert
json

{
  "event": "LowBalanceAlert",
  "data": {
    "customer_id": 5,
    "current_balance": 5000,
    "threshold": 10000,
    "message": "Saldo Anda hampir habis. Silakan top up.",
    "timestamp": "2024-05-20T10:45:00+08:00"
  }
}

3. Channel: private-umkm.{umkm_id}
Event: NewOrderFromCustomer
json

{
  "event": "NewOrderFromCustomer",
  "data": {
    "order_id": 125,
    "order_code": "ECO-240520-003",
    "customer_name": "Sinta",
    "items_count": 3,
    "items_total": 35000,
    "delivery_fee": 10000,
    "timestamp": "2024-05-20T10:50:00+08:00"
  }
}

Event: CourierPickedUp
json

{
  "event": "CourierPickedUp",
  "data": {
    "order_id": 125,
    "order_code": "ECO-240520-003",
    "kurir_name": "Budi",
    "timestamp": "2024-05-20T11:00:00+08:00"
  }
}

4. Channel: private-admin.fleet
Event: CourierOffline
json

{
  "event": "CourierOffline",
  "data": {
    "kurir_id": 3,
    "kurir_name": "Budi",
    "motor_plate": "KT 1234 AB",
    "reason": "low_battery",
    "battery_percent": 18,
    "last_location": { "lat": -0.502, "lng": 117.153 },
    "timestamp": "2024-05-20T11:00:00+08:00"
  }
}

[SECTION 22] API REQUEST/RESPONSE EXAMPLES
1. POST /orders (Create Order by Customer)
Request:
json

POST /api/v1/orders
Authorization: Bearer {customer_token}
Content-Type: application/json
X-Idempotency-Key: 550e8400-e29b-41d4-a716-446655440000

{
  "umkm_id": 5,
  "items": [
    { "menu_item_id": 12, "quantity": 2, "notes": "Tidak pedas" },
    { "menu_item_id": 8, "quantity": 1, "notes": "" }
  ],
  "delivery_address": "Jl. Juanda No. 45, Samarinda",
  "lat": -0.4982,
  "lng": 117.1456,
  "payment_method": "customer_wallet",
  "tip_amount": 5000
}

Response (201 Created):
json

{
  "success": true,
  "data": {
    "order_id": 125,
    "order_code": "ECO-240520-003",
    "status": "pending",
    "items_total": 35000,
    "delivery_fee": 10000,
    "tip_amount": 5000,
    "grand_total": 50000,
    "customer_payable": 40000,
    "umkm_payable": 10000,
    "payment_method": "customer_wallet",
    "estimated_pickup": "15 menit",
    "created_at": "2024-05-20T10:50:00+08:00"
  }
}

Error (402 Insufficient Balance):
json

{
  "success": false,
  "error": {
    "code": "INSUFFICIENT_BALANCE",
    "message": "Saldo Anda tidak mencukupi. Saldo: Rp 30.000, dibutuhkan: Rp 50.000",
    "details": {
      "required": 50000,
      "available": 30000
    }
  }
}

2. PATCH /umkm/orders/{id}/confirm (UMKM Konfirmasi Order Siap)
Request:
json

PATCH /api/v1/umkm/orders/125/confirm
Authorization: Bearer {umkm_token}

Response (200 OK):
json

{
  "success": true,
  "data": {
    "order_id": 125,
    "status": "searching_courier",
    "message": "Order siap, mencari kurir terdekat..."
  }
}

3. POST /orders/{id}/proof-delivered (Kurir Selesai Antar)
Request:
json

POST /api/v1/orders/125/proof-delivered
Authorization: Bearer {kurir_token}
Content-Type: multipart/form-data

photo: [file]
cod_received: true
cod_amount: 50000

Response (200 OK):
json

{
  "success": true,
  "data": {
    "order_id": 125,
    "status": "delivered",
    "payment_status": "paid",
    "delivered_at": "2024-05-20T11:10:00+08:00",
    "proof_url": "https://s3.../pod/...",
    "tip_amount": 5000,
    "kurir_base_pay": 2000,
    "umkm_ongkir_debit": 10000,
    "umkm_items_credit": 35000
  }
}

4. POST /customer/wallet/topup-request (Customer Top Up)
Request:
json

POST /api/v1/customer/wallet/topup-request
Authorization: Bearer {customer_token}
Content-Type: application/json

{
  "amount": 100000,
  "payment_method": "qris"
}

Response (200 OK):
json

{
  "success": true,
  "data": {
    "transaction_id": "WT-240520-001",
    "amount": 100000,
    "payment_method": "qris",
    "qris_string": "00020101021126610016COM.NOBUBANK.WWW...",
    "qris_image_url": "https://api.ecokurir.id/qris/WT-240520-001.png",
    "expires_at": "2024-05-20T12:00:00+08:00",
    "status": "pending"
  }
}

5. POST /auth/customer/otp-request (Customer Login OTP)
Request:
json

POST /api/v1/auth/customer/otp-request
Content-Type: application/json

{ "phone": "081234567890" }

Response (200 OK):
json

{
  "success": true,
  "data": {
    "expires_in": 300,
    "masked_phone": "0812-***-7890"
  }
}

6. GET /umkm (Customer Browse UMKM)
Request:
json

GET /api/v1/umkm?zone=zona_a&is_open=true&search=warung&page=1&per_page=20
Authorization: Bearer {customer_token}

Response (200 OK):
json

{
  "success": true,
  "data": [
    {
      "id": 5,
      "shop_name": "Warung Bu Rina",
      "zone_code": "zona_a",
      "floor": 1,
      "description": "Masakan rumahan khas Manado",
      "cover_photo_path": "umkm/5/cover.jpg",
      "is_open": true,
      "rating_avg": 4.5,
      "rating_count": 23,
      "estimated_delivery_min": 15,
      "distance_km": 0.3
    }
  ],
  "meta": {
    "current_page": 1,
    "per_page": 20,
    "total": 1,
    "last_page": 1
  }
}

7. GET /admin/fleet/telemetry (Admin Live Map Data)
Request:
json

GET /api/v1/admin/fleet/telemetry
Authorization: Bearer {admin_cookie}

Response (200 OK):
json

{
  "success": true,
  "data": {
    "kurir": [
      {
        "id": 3,
        "name": "Budi",
        "plate": "KT 1234 AB",
        "battery": 67,
        "online": true,
        "lat": -0.502134,
        "lng": 117.153456,
        "status": "in_use",
        "shift_start": "08:00",
        "orders_today": 5
      }
    ],
    "total_online": 1,
    "total_active_orders": 3
  }
}

8. POST /orders/{id}/cancel (Customer Cancel Order)
Request:
json

POST /api/v1/orders/125/cancel
Authorization: Bearer {customer_token}

Response (200 OK):
json

{
  "success": true,
  "data": {
    "order_id": 125,
    "status": "cancelled",
    "penalty_fee": 3000,
    "refund_amount": 47000,
    "refund_reason": "Customer cancel at status: assigned"
  }
}

9. POST /tracking/gps (Kurir GPS Update)
Request:
json

POST /api/v1/tracking/gps
Authorization: Bearer {kurir_token}
Content-Type: application/json

{ "lat": -0.502134, "lng": 117.153456 }

Response (200 OK):
json

{ "success": true, "data": { "accepted": true, "next_update_sec": 3 } }

Error (429 Too Many Requests):
json

{
  "success": false,
  "error": {
    "code": "RATE_LIMIT_EXCEEDED",
    "message": "GPS update terlalu cepat. Tunggu 2 detik.",
    "details": { "retry_after": 2 }
  }
}

10. POST /orders/{id}/report-failure (Kurir Report Delivery Failure)
Request:
json

POST /api/v1/orders/125/report-failure
Authorization: Bearer {kurir_token}
Content-Type: multipart/form-data

type: customer_not_found
photo: [file]
notes: "Sudah tunggu 10 menit, tidak ada jawaban"

Response (200 OK):
json

{
  "success": true,
  "data": {
    "order_id": 125,
    "status": "delivered_fail",
    "proof_url": "https://s3.../pod/failure_125.jpg"
  }
}

[SECTION 23] TESTING STRATEGY
1. Backend (Laravel — PHPUnit/Pest):
Test Type
Scope
Target Coverage
Tools
Unit Test
Models, Services, Helpers
80%
PHPUnit/Pest
Feature Test
API endpoints, auth, middleware
90%
PHPUnit + Http testing
Integration Test
Order flow, wallet transaction, dispatch
Core flows
PHPUnit + Test DB
Database Test
Migrations, seeders, constraints
100%
PHPUnit

Key test scenarios:
   - Wallet: concurrent topup + order placement (race condition test)
   - Dispatch: assign nearest courier, fallback logic, battery threshold
   - State machine: invalid status transitions rejected
   - Cancellation: correct penalty applied per state
   - COD: full settlement flow

2. Flutter App (Integration/E2E):
Test Type
Scope
Tools
Widget Test
Individual screens, button states
flutter_test
Integration Test
Full user flow: login -> create order -> track
integration_test
Manual QA
Network offline/online switching, GPS mock
Physical device

Key test scenarios:
   - Kurir: complete order flow (accept -> pickup -> transit -> deliver)
   - Offline: queue actions, auto-sync when reconnected
   - Battery: low battery threshold triggers offline
   - Photo upload: compression, EXIF strip verification

3. React Web (Jest + React Testing Library):
Test Type
Scope
Tools
Unit Test
Components, hooks, utils
Jest + RTL
Integration Test
Dashboard data flow, form submission
Jest + MSW (mock API)

4. Load Testing (k6/Artillery):
Scenario
Target
Tools
API Load
500 concurrent users, 100 req/s
k6
WebSocket
200 concurrent connections, GPS stream every 3s
k6 ws plugin
Database
Query performance under 10k order records
Artillery

Load test schedule: Sebelum staging UAT, sebelum production launch, setiap major release

[SECTION 24] PERFORMANCE SLA
1. Response Time Targets:
Endpoint Type
p50
p95
p99
Simple GET (balance, profile)
< 100ms
< 300ms
< 500ms
Order Creation
< 200ms
< 500ms
< 1s
List with Pagination
< 150ms
< 400ms
< 800ms
File Upload (init)
< 100ms
< 300ms
< 500ms
GPS Update
< 50ms
< 150ms
< 300ms
Admin Dashboard (telemetry)
< 300ms
< 800ms
< 1.5s

2. Capacity Planning:
Metric
v1.0 Target
v2.0 Scale
Concurrent Kurir
5
20
Concurrent UMKM
20
100
Orders per Day
100
500
Orders per Minute (peak)
5
20
WebSocket Connections
30
100
Database Size (Year 1)
< 5 GB
< 20 GB

3. Database Indexing Strategy:
   - orders: INDEX(umkm_id, status), INDEX(kurir_id, status), INDEX(created_at), INDEX(order_code)
   - wallet_transactions: INDEX(umkm_id, created_at), INDEX(reference_type, reference_id)
   - kurir_shifts: INDEX(kurir_id, started_at)
   - All foreign keys indexed otomatis di PostgreSQL

4. Caching Strategy (Redis):
Key Pattern
Data
TTL
Invalidation
kurir:{id}:location
GPS lat, lng, battery
30 detik
Overwrite tiap GPS update
kurir:{id}:status
Online/Offline
1 jam
Status change
umkm:{id}:balance
Saldo UMKM
5 menit
Setiap wallet transaction
zone:{code}:rate
Ongkir flat rate
24 jam
Admin update zone
order:{id}:detail
Order detail (read-heavy)
10 menit
Status change
dispatch:queue:{zone}
Kurir terdekat list
1 menit
Kurir status/location change

Cache Invalidation: Selalu invalidate via Event Listener di Laravel (WalletTransactionCreated, OrderStatusUpdated, dll)

[SECTION 25] QUEUE WORKER CONFIGURATION
1. Queue Driver: Redis
2. Queue Names & Priority:
Queue Name
Priority
Jobs
default
Normal
Email notifications, webhook callbacks
gps
High
GPS checkpoint persist to DB
photos
Normal
EXIF strip, image compression
dispatch
High
Smart dispatch, fallback logic
reports
Low
Daily report generation, data aggregation

3. Worker Configuration (supervisord):
ini

[program:laravel-worker-default]
process_name=%(program_name)s_%(process_num)02d
command=php /var/www/artisan queue:work redis --queue=default --sleep=3 --tries=3 --timeout=60
autostart=true
autorestart=true
numprocs=2
user=www-data

[program:laravel-worker-gps]
process_name=%(program_name)s_%(process_num)02d
command=php /var/www/artisan queue:work redis --queue=gps --sleep=1 --tries=2 --timeout=30
autostart=true
autorestart=true
numprocs=2
user=www-data

[program:laravel-worker-photos]
process_name=%(program_name)s_%(process_num)02d
command=php /var/www/artisan queue:work redis --queue=photos --sleep=3 --tries=3 --timeout=120
autostart=true
autorestart=true
numprocs=1
user=www-data

[program:laravel-worker-dispatch]
process_name=%(program_name)s_%(process_num)02d
command=php /var/www/artisan queue:work redis --queue=dispatch --sleep=1 --tries=1 --timeout=30
autostart=true
autorestart=true
numprocs=1
user=www-data

4. Failed Job Handling:
   - Max retries: 3 (kecuali dispatch = 1, karena harus real-time)
   - Failed jobs disimpan di tabel failed_jobs
   - Alert ke Slack/Email jika failed_jobs > 10 dalam 1 jam
   - Retry manual via php artisan queue:retry {id} atau php artisan queue:retry all
   - Auto-cleanup: failed_jobs older than 30 hari dihapus via scheduled command

5. Scheduled Commands (Laravel Scheduler):
Command
Frequency
Purpose
artisan cache:clear:expired
Every minute
Clear expired cache keys
artisan queue:prune-batches
Daily
Clean old batch records
artisan db:seed --class=ZoneRateSeeder
Daily
Sync zone rates from config
artisan report:daily
Daily 23:59 WITA
Generate daily report
artisan backup:run
Daily 02:00 WITA
Database backup
artisan gps:checkpoint-persist
Every 5 minutes
Persist GPS checkpoints to DB
artisan order:stale-cleanup
Every hour
Cancel orders stuck in pending > 10 min (UMKM no confirm) atau searching_courier > 15 min (no kurir available)
artisan notification:cleanup
Daily 03:00 WITA
Hapus notifikasi older than 30 hari
artisan activity-log:cleanup
Daily 03:30 WITA
Hapus activity logs older than 90 hari
artisan refund:process
Every 5 minutes
Proses refund yang sudah approved -> credit ke wallet customer
artisan kurir:bonus-calculate
Daily 23:59 WITA
Hitung bonus harian kurir (>= 15 order) -> create kurir_payouts record
artisan settlement:auto-match
Daily 00:30 WITA
Auto-match setoran kas kurir jika selisih <= Rp 5.000

[SECTION 26] SESSION & TOKEN MANAGEMENT
1. Kurir (Flutter — Bearer Token):
Property
Value
Token Type
Laravel Sanctum personal access token
Expiry
30 hari
Refresh Flow
Auto-refresh via silent re-login (phone + password) saat 401
Max Devices
1 device per kurir (token lama di-revoke saat login baru)
Revocation
Logout, admin force-logout, password change

2. UMKM/Admin (React Web — HttpOnly Cookie):
Property
Value
Token Type
Laravel Sanctum session cookie
Expiry
8 jam (session)
Remember Me
30 hari (optional)
CSRF Protection
XSRF-TOKEN cookie + X-XSRF-TOKEN header
SameSite
Strict
Secure
True (HTTPS only)

3. Token Refresh Flow (Kurir):
   - App intercept 401 response
   - Cek apakah ada stored credentials (phone + password encrypted di Flutter Secure Storage)
   - Auto-login ulang -> dapatkan token baru -> retry original request
   - Jika gagal (password salah/wrong credentials) -> redirect ke login screen

4. OTP Flow (UMKM):
   - Request OTP -> POST /auth/umkm/otp-request -> backend generate 6 digit -> simpan di otp_sessions (expires 5 menit) -> kirim via WhatsApp
   - Verify OTP -> POST /auth/umkm/otp-verify -> backend validate -> create session cookie -> mark otp_session as used
   - Wrong OTP -> increment attempts -> block setelah 5 attempts -> unlock setelah 1 jam

[SECTION 27] APP STORE DEPLOYMENT (PLAY STORE)
1. Prerequisites:
   - Google Play Developer account ($25 one-time)
   - App signing key (keystore) disimpan di secure location (tidak commit ke git)
   - Privacy policy URL (hosted di website EcoKurir)
   - App icon, screenshots (min 4: phone, 7-inch tablet)

2. Release Tracks:
Track
Purpose
Audience
Update Frequency
Internal Testing
Quick smoke test
Dev team
Setiap build
Closed Testing
Beta testing
Selected UMKM & kurir
Weekly
Open Testing
Public beta
Anyone on Play Store
Monthly
Production
Stable release
All users
Bi-weekly / as needed

3. Build & Release Process:
   - Bump versionCode dan versionName di pubspec.yaml
   - flutter build appbundle --release (generate .aab)
   - Sign dengan keystore (handled by Play App Signing)
   - Upload ke Google Play Console
   - Isi release notes (bahasa Indonesia)
   - Submit untuk review (typical review time: 1-3 hari untuk new app, < 24 jam untuk update)

4. Versioning Convention:
   - versionName: MAJOR.MINOR.PATCH (eg. 1.0.0)
   - versionCode: integer increment (eg. 1, 2, 3)
   - MAJOR: breaking changes, MINOR: new features, PATCH: bug fixes

5. Rollback Strategy:
   - Play Store tidak support rollback langsung
   - Strategy: publish versi sebelumnya sebagai "hotfix" dengan versionCode lebih tinggi
   - Staged rollout: 10% -> 50% -> 100% untuk monitor crash rate

[SECTION 28] LEGAL & COMPLIANCE
1. PDPL (Perlindungan Data Pribadi) — UU No. 27 Tahun 2022:
Requirement
Implementation
Consent
Checkbox persetujuan privacy policy saat registrasi
Right to Access
User bisa download semua data pribadi mereka via Settings
Right to Erasure
User bisa request hapus akun (soft delete 30 hari, hard delete setelahnya)
Data Minimization
Hanya collect data yang diperlukan (phone, name, location saat shift)
Breach Notification
Notify user dalam 3x24 jam jika ada data breach
DPO Contact
Email: privacy@ecokurir.id

2. Privacy Policy Must-Have:
   - Data yang dikumpulkan (nama, phone, GPS location, photo)
   - Tujuan penggunaan (dispatch, tracking, POD, billing)
   - Pihak ketiga yang menerima data (payment gateway, WA provider, cloud hosting)
   - Hak user (akses, koreksi, hapus, withdraw consent)
   - Data retention period
   - Contact information

3. Terms of Service Must-Have:
   - Ketentuan penggunaan layanan
   - Aturan pembatalan dan penalti
   - Tanggung jawab kurir (barang hilang/rusak)
   - Tanggung jawab UMKM (informasi pesanan akurat)
   - Limitation of liability
   - Dispute resolution

4. Financial Compliance:
   - Wallet saldo bukan simpanan (bukan bank), tidak bisa transfer antar user
   - Saldo tidak bisa di-withdraw oleh UMKM (hanya untuk bayar ongkir)
   - Sisa saldo bisa di-refund jika UMKM berhenti beroperasi
   - Ledger transaksi wajib disimpan untuk audit

[SECTION 29] API VERSIONING STRATEGY
1. Versioning Method: URL Path (/api/v1/, /api/v2/)
2. Version Lifecycle:
Phase
Duration
Description
Active
6-12 bulan
Version terbaru, full support, bug fixes
Maintenance
3-6 bulan
Bug fixes only, no new features, migration guide provided
Deprecated
3 bulan
Read-only, return Deprecation header, no fixes
Sunset
0
Endpoint returns 410 Gone

3. Deprecation Headers:
   - Sunset: Sat, 01 Jan 2025 00:00:00 GMT
   - Deprecation: true
   - Link: <https://docs.ecokurir.id/migration/v1-to-v2>; rel="migration-guide"

4. Breaking vs Non-Breaking Changes:
   - Non-breaking (tidak perlu version bump): tambah field baru di response, tambah optional query param, tambah endpoint baru
   - Breaking (perlu version bump): hapus/ubah field, ubah tipe data, ubah method, ubah auth mechanism

5. Migration Communication:
   - Email notifikasi ke semua developer/integrator 90 hari sebelum sunset
   - In-app banner di admin panel
   - Changelog di documentation site

[SECTION 30] TROUBLESHOOTING RUNBOOK
1. Kurir tidak bisa login:
   - Cek apakah user is_active = true di database
   - Cek apakah phone number benar
   - Reset password via admin panel
   - Cek FCM token jika notifikasi tidak masuk

2. Order stuck di "searching_courier":
   - Cek apakah ada kurir online di Redis
   - Cek apakah semua kurir online baterai < 20%
   - Manual assign via admin panel: PATCH /admin/orders/{id}/assign { "kurir_id": X }
   - Cek Reverb WebSocket connection status

3. Saldo UMKM tidak terpotong setelah order selesai:
   - Cek wallet_transactions untuk order tersebut
   - Cek apakah queue worker berjalan (supervisorctl status)
   - Manual reconcile via admin panel
   - Cek apakah ada failed job terkait

4. GPS kurir tidak update di peta:
   - Cek WebSocket connection di browser dev tools
   - Cek Redis key kurir:{id}:location
   - Cek apakah kurir app dalam status Online
   - Restart Reverb server jika semua koneksi putus

5. Foto POD tidak muncul:
   - Cek MinIO/S3 connectivity
   - Cek apakah file_path di database benar
   - Cek pre-signed URL expiry
   - Cek bucket policy dan CORS configuration

6. Topup QRIS tidak masuk:
   - Cek webhook logs di tabel payment_webhooks
   - Cek apakah payment gateway sudah kirim callback
   - Manual verify via payment gateway dashboard
   - Manual credit via admin panel dengan approval super_admin

[SECTION 31] TECHNICAL RISKS & MITIGATIONS
Bagian ini berisi risiko teknis yang spesifik untuk konteks aplikasi kurir & lokasi Teras Samarinda, beserta solusinya.

1. Android Background GPS Kill (CRITICAL)
Risk: Android (terutama versi 12+) memiliki fitur "Doze Mode" yang akan mematikan proses GPS jika aplikasi diminimize (misal: kurir buka Google Maps). Akibatnya, tracking berhenti dan posisi kurir freeze di peta admin.
Mitigation:
- Wajib implementasi **Foreground Service** di Flutter (gunakan package `flutter_foreground_task` atau `workmanager`).
- Tampilkan notifikasi persisten "EcoKurir sedang melacak lokasi Anda" agar OS tidak membunuh proses.
- Request permission `ACCESS_BACKGROUND_LOCATION` di Android 10+.

2. GPS Drift di Area Indoor/Semi-Outdoor
Risk: Teras Samarinda adalah area semi-tertutup. Sinyal GPS sering memantul (multipath error) menyebabkan posisi kurir "loncat" atau tidak akurat saat di dalam koridor tenant.
Mitigation:
- Gunakan **Geofencing Radius** yang lebih longgar (50-100m) untuk validasi "Arrive at Shop".
- Fitur tombol manual "Saya Sudah Sampai" yang tetap bisa diklik meskipun GPS tidak stabil, dengan validasi timestamp.
- Smart Dispatch tetap menggunakan jarak Haversine kasar, bukan presisi meter.

3. Adaptive GPS untuk Hemat Baterai
Risk: Update GPS setiap 3 detik secara terus-menerus menguras baterai HP kurir dan kuota data.
Mitigation:
- Implementasi **Adaptive Interval**:
  - Status "Online/Idle": Update tiap 30 detik.
  - Status "Menuju Toko" / "Mengantar": Update tiap 3 detik.
  - Status "Stopped": Update tiap 10 detik.
- Backend menginstruksikan interval via WebSocket payload `config_update`.

4. Timezone Mismatch (WITA vs UTC)
Risk: Server default UTC, user di Samarinda (WITA/UTC+8). Laporan keuangan dan log order bisa meleset 8 jam (misal: order jam 23:30 WITA tercatat sebagai besok di UTC).
Mitigation:
- Database & Server tetap simpan data dalam **UTC**.
- Set `APP_TIMEZONE='Asia/Makassar'` di `.env` Laravel.
- Frontend (React/Flutter) melakukan konversi tampilan ke WITA saat render.
- Cron job/Scheduled command harus diset run time dalam UTC (misal: Daily Report 23:59 WITA = 15:59 UTC).

5. Ukuran Aplikasi (APK) Terlalu Besar
Risk: User/kurir dengan HP entry-level dan memori terbatas kesulitan install jika APK > 50MB.
Mitigation:
- Gunakan **App Bundle (.aab)** untuk Play Store (auto-split per arsitektur CPU).
- Aktifkan `shrinkResources true` dan `minifyEnabled true` di `build.gradle`.
- Kompres aset gambar di folder `assets/`.

6. Database Connection Limit
Risk: Jumlah koneksi PostgreSQL bisa penuh jika PHP-FPM + Queue Worker + Reverb membuka koneksi bersamaan.
Mitigation:
- Set `pool_size` di `config/database.php` sesuai kapasitas server (misal: max 20 koneksi per worker).
- Gunakan **PgBouncer** jika skala sudah > 5 server (opsional untuk v1.0).

[SECTION 32] GLOSSARY
Daftar istilah teknis untuk menyamakan persepsi tim.

Istilah
Definisi
ACID
Atomicity, Consistency, Isolation, Durability (standar transaksi database aman).
API
Application Programming Interface (jembatan komunikasi antar sistem).
CDN
Content Delivery Network (jaringan server untuk mempercepat akses aset statis).
FCM
Firebase Cloud Messaging (layanan push notification dari Google).
Geofencing
Teknologi memicu aksi saat perangkat masuk/keluar area virtual.
Haversine
Rumus matematika menghitung jarak antar titik koordinat di bola bumi.
Idempotency
Sifat operasi yang bisa dijalankan berulang kali tanpa mengubah hasil akhir.
MVP
Minimum Viable Product (versi produk paling dasar yang sudah bisa dipakai).
ORM
Object-Relational Mapping (cara interaksi database pakai kode, misal Eloquent).
OTP
One-Time Password (kode verifikasi sekali pakai).
POD
Proof of Delivery (bukti pengiriman, biasanya foto).
PgBouncer
Connection pooler untuk PostgreSQL.
Race Condition
Bug yang terjadi karena dua proses mengakses data sama secara bersamaan.
Redis
In-memory data store, dipakai untuk cache, queue, dan session cepat.
Reverb
WebSocket server native dari Laravel (pengganti Pusher).
Sanctum
Package Laravel untuk autentikasi API (token & cookie).
WITA
Waktu Indonesia Tengah (UTC+8), timezone Samarinda.
WebSocket
Protokol komunikasi dua arah real-time (client <-> server).

[SECTION 33] PRE-LAUNCH CHECKLIST
Daftar verifikasi wajib sebelum menekan tombol "Deploy to Production".

A. Server & Infrastructure
[ ] Environment Variables: Pastikan `APP_ENV=production` dan `APP_DEBUG=false`.
[ ] Timezone: Pastikan `APP_TIMEZONE='Asia/Makassar'` di set di `.env`.
[ ] App Key: Pastikan `APP_KEY` sudah di-generate dan aman.
[ ] Database: Migration sudah jalan (`php artisan migrate --force`).
[ ] Seeder: Data master (Zona, Admin User) sudah ter-seed.
[ ] Storage: Folder `storage/` dan `bootstrap/cache/` writable (chmod 775).
[ ] Queue: Supervisor service sudah running (`supervisorctl status`).
[ ] Scheduler: Cron job untuk `php artisan schedule:run` sudah terpasang.
[ ] SSL: Certbot/Let's Encrypt aktif untuk domain api & app.
[ ] Backup: Script backup database sudah teruji dan berjalan otomatis.

B. Security & API
[ ] API Keys: Google Maps & Payment Gateway key sudah di-restrict (hanya domain/IP server yang boleh akses).
[ ] CORS: Config CORS di Laravel hanya izinkan domain frontend resmi.
[ ] Rate Limiting: Pastikan throttle middleware aktif.
[ ] Admin Default: Password user `admin@ecokurir.id` sudah diganti dari default.
[ ] File Upload: Test upload foto POD berhasil dan EXIF ter-strip.

C. Mobile App (Flutter)
[ ] Foreground Service: Pastikan permission background location & notifikasi aktif.
[ ] App Icon & Splash: Sudah sesuai brand guideline.
[ ] Version Code: Sudah di-increment (misal: 1 -> 2).
[ ] Release Build: Test APK release (bukan debug) di HP fisik low-end.
[ ] Deep Link: Test klik notifikasi membuka halaman order yang benar.

D. Smoke Test (Post-Deploy)
[ ] Login Kurir & UMKM berhasil.
[ ] Create Order -> Saldo terpotong -> Kurir dapat notifikasi.
[ ] Kurir update GPS -> Peta Admin bergerak.
[ ] Kurir upload foto POD -> Foto muncul di Web.
[ ] Topup QRIS -> Saldo bertambah otomatis setelah bayar.
[ ] Health Check: `GET /health` return status 200 OK.

[SECTION 34] KURIR PAYOUT & SETTLEMENT MODEL
Bagian ini mendefinisikan bagaimana kurir dibayar, bagaimana uang COD disetor, dan reconciliation antara uang fisik vs catatan sistem.

34.1. Kurir Compensation Model
Kurir mendapat pendapatan dari 3 sumber:

Sumber
Perhitungan
Contoh
Base Pay per Order
Rp 2.000 per order selesai (flat)
5 order = Rp 10.000
Tip dari Customer
100% masuk ke kurir (via wallet atau COD cash)
Customer kasih Rp 5.000 tip = Rp 5.000
Bonus Harian
Jika selesai >= 15 order/hari: bonus Rp 10.000
15 order = +Rp 10.000

Catatan: Ongkir (delivery_fee) adalah revenue EcoKurir, dibayar oleh UMKM via wallet deduction saat order delivered. Kurir hanya mendapat base_pay + tip.
Bonus Daily Reset: "Hari" didefinisikan sebagai 00:00 - 23:59 WITA (bukan per-shift). Jika shift crossing midnight, order dihitung berdasarkan delivered_at timestamp. Bonus dikreditkan saat shift disetujui oleh admin.

UMKM Rating Calculation: rating_avg = AVG(rating) dari semua orders yang memiliki rating (tidak null). Rolling window: semua waktu (tidak ada expiry). rating_count = COUNT(rating) where rating IS NOT NULL. Display: 1 decimal place (e.g., 4.3). Minimum 1 rating untuk ditampilkan. Jika 0 rating: tampilkan "Belum ada rating".

34.2. COD Settlement Flow (End of Shift)
1. Kurir menyelesaikan shift -> klik "Akhiri Shift" di app.
2. Sistem menghitung:
   - Total COD collected = sum(items_total + tip_amount) dari semua order COD yang delivered dalam shift tersebut.
   - Total base pay = jumlah_order * Rp 2.000.
3. Kurir harus setor uang fisik ke Admin Pool: `total COD collected` (items_total + tip dari semua order COD).
4. Admin input di Dashboard: "Setor Kas Kurir Budi: Rp 150.000".
5. Sistem membandingkan:
   - `amount_actual` vs `amount_expected` (dari step 2).
   - Jika selisih <= Rp 5.000: auto-approve (toleransi kembalian).
   - Jika selisih > Rp 5.000: flag sebagai `shortage`, kurir harus jelaskan.
6. Setelah shift disetujui, sistem mendistribusikan uang:
   - items_total dari setiap order COD dikreditkan ke wallet UMKM terkait (wallet_transactions: type=credit, reference_type=order_settlement).
   - tip_amount dikreditkan ke kurir wallet (kurir_payouts: type=tip).
   - base_pay dikreditkan ke kurir wallet (kurir_payouts: type=base_pay).
   - delivery_fee (ongkir) sudah dipotong dari UMKM wallet saat order delivered (tidak lewat cash settlement).
   - EcoKurir revenue = sum(delivery_fee) dari semua order (sudah dipotong dari UMKM wallet).

34.3. Wallet Settlement (Kurir)
Kurir juga punya wallet (opsional) untuk menerima base pay + bonus + tip non-COD.
Schema: tabel `kurir_wallets` dan `kurir_payouts` ada di Section 3 (ERD).
  created_at timestamp
  updated_at timestamp
}

34.4. Kurir Withdrawal (Tarik Saldo)
1. Kurir request withdraw minimal Rp 50.000.
2. Status: `pending` -> Admin approve -> `approved` -> Uang ditransfer (manual/transfer bank).
3. Admin bisa reject dengan alasan -> saldo kembali ke kurir.
4. Riwayat withdrawal tercatat di `kurir_payouts` dengan type: `withdrawal`.

34.5. API Endpoints — Kurir Settlement
POST /kurir/shift/end (Auth: Kurir) -> Akhiri shift, hitung summary COD. Body: { "battery_end": 45, "notes": "" }
GET /kurir/shift/summary (Auth: Kurir) -> Summary shift berjalan: total order, COD collected, base pay.
POST /kurir/wallet/withdraw (Auth: Kurir) -> Request withdrawal. Body: { "amount": 100000, "bank_account": "BCA 1234567890" }
GET /kurir/wallet/balance (Auth: Kurir) -> Saldo kurir saat ini.
GET /kurir/payouts/history (Auth: Kurir) -> Riwayat payout & withdrawal.
POST /admin/settlement/verify (Auth: Admin) -> Verifikasi setoran kas kurir. Body: { "kurir_id": 3, "shift_id": 12, "amount_actual": 150000, "notes": "" }
POST /admin/payout/approve (Auth: Admin) -> Approve withdrawal kurir. Body: { "payout_id": 45 }
POST /admin/payout/reject (Auth: Admin) -> Reject withdrawal kurir. Body: { "payout_id": 45, "reason": "Data rekening tidak valid" }

34.6. Settlement Dispute Handling
Jika kurir mengklaim setoran lebih dari yang tercatat:
1. Admin cek `cash_settlements` dan `kurir_shifts` untuk shift terkait.
2. Bandingkan dengan `orders` yang `payment_method = customer_cod` dan `payment_status = paid`.
3. Expected cash = sum(items_total + tip_amount) dari semua order COD yang delivered dalam shift tersebut.
4. Jika ada order COD yang statusnya `delivered` tapi belum tercatat sebagai `paid`, admin bisa manual reconcile.
5. Semua aksi reconcile tercatat di audit log.

[SECTION 35] UMKM MENU MANAGEMENT & ONBOARDING
Bagian ini mendefinisikan bagaimana UMKM baru masuk sistem, bagaimana mereka manage katalog menu, dan bagaimana admin approve tenant baru.

35.1. UMKM Onboarding Flow
1. Admin mendaftarkan UMKM baru di Admin Panel (AD-03).
2. Admin input: nama toko, pemilik, no HP, zona/lantai, kategori.
3. Sistem generate akun UMKM dengan password temporary.
4. Admin share credentials ke pemilik UMKM (via WhatsApp/printed card).
5. UMKM login pertama kali -> wajib ganti password -> setup profil toko (jam buka, deskripsi, foto).
6. UMKM mulai tambah menu items.

35.2. UMKM Menu CRUD
UMKM bisa manage menu mereka sendiri via web panel.
Schema: tabel `menu_items` ada di Section 3 (ERD).

UM-03 (UMKM Menu Management Screen):
- URL: /umkm/menu
- Layout: Header "Kelola Menu" + tombol "Tambah Menu"
- List menu: foto thumbnail, nama, harga, kategori, toggle available/unavailable, tombol edit/hapus
- Form tambah/edit: nama, deskripsi, harga, kategori (dropdown), upload foto, toggle featured, toggle available
- Bulk actions: "Set All Unavailable" (tutup semua menu), "Set All Available" (buka semua)
- Search & filter by category

35.3. UMKM Profile & Settings
UM-04 (UMKM Settings Screen):
- URL: /umkm/settings
- Profil toko: nama toko (readonly), deskripsi toko, foto cover toko, kategori utama
- Jam operasional: buka dari jam X sampai jam Y (default 08:00-22:00), bisa set per hari
- Toggle Buka/Tutup toko: manual override jam operasional
- Info kontak: no HP (readonly), email (optional)
- Ganti password

35.4. API Endpoints — UMKM Menu & Onboarding
POST /admin/umkm/create (Auth: Admin) -> Buat akun UMKM baru. Body: { "name": "Warung Bu Rina", "phone": "0812...", "zone_code": "zona_a", "floor": 2, "category": "kuliner", "password": "temp123" }
GET /umkm/menu (Auth: UMKM) -> List semua menu milik UMKM ini.
POST /umkm/menu (Auth: UMKM) -> Tambah menu baru. Body: { "name": "Nasi Goreng", "price": 15000, "category": "Makanan", "description": "...", "photo": file }
PATCH /umkm/menu/{id} (Auth: UMKM) -> Update menu. Body: { "name": "...", "price": 18000, "is_available": true }
DELETE /umkm/menu/{id} (Auth: UMKM) -> Hapus menu (soft delete).
PATCH /umkm/menu/{id}/toggle (Auth: UMKM) -> Toggle available/unavailable.
PATCH /umkm/settings (Auth: UMKM) -> Update profil & jam operasional. Body: { "description": "...", "operating_hours": { "mon": {"open": "08:00", "close": "22:00"}, ... }, "is_open": true }
GET /umkm/settings (Auth: UMKM) -> Get profil & settings saat ini.

35.5. Admin UMKM Management (AD-03)
- URL: /admin/umkm
- List semua UMKM: nama, pemilik, zona, status (aktif/nonaktif), total order bulan ini, rating rata-rata
- Tombol: "Tambah UMKM", "Edit", "Deactivate/Activate", "Reset Password"
- Form tambah UMKM: nama toko, nama pemilik, no HP, zona, lantai, kategori, password temporary
- Deactivate UMKM: semua menu jadi unavailable, order baru ditolak, customer tidak bisa lihat toko di browse

[SECTION 36] REFUND & REVERSAL RULES
Bagian ini mendefinisikan bagaimana uang dikembalikan saat order dibatalkan, gagal, atau ada masalah.

36.1. Refund Matrix

Skenario
Siapa yang refund
Ke siapa
Kapan
Amount
Customer cancel (pending/confirmed)
Sistem
Customer wallet
Otomatis saat cancel
Full items_total + tip_amount (customer payable)
Customer cancel (assigned)
Sistem
Customer wallet
Otomatis saat cancel
items_total + tip_amount - Rp 3.000 (penalti)
Customer cancel (picked_up)
Sistem
Customer wallet
Otomatis saat cancel
items_total + tip_amount - Rp 3.000 - delivery_fee
UMKM cancel (setelah confirm)
UMKM (potong saldo UMKM)
Customer wallet
Otomatis saat UMKM cancel
Full items_total + tip_amount + delivery_fee (UMKM tanggung semua)
Kurir cancel (setelah accept)
Sistem (tidak ada penalti ke customer)
Customer wallet
Otomatis, fallback ke kurir lain
Full items_total + tip_amount
COD reject (customer tidak ada)
Tidak ada refund
-
-
Customer tetap bayar items_total + tip_amount (sudah di Section 6.2)
Order gagal (barang rusak/hilang di jalan)
EcoKurir (admin approve)
Customer wallet
Manual via admin
Full items_total + tip_amount + kompensasi Rp 5.000

Catatan: delivery_fee (ongkir) HANYA dipotong dari UMKM wallet saat order berhasil delivered. Jika order dibatalkan/dikembalikan, UMKM TIDAK kena ongkir.

36.2. Refund Flow (Wallet Payment)
1. Trigger: Customer cancel / UMKM cancel / Admin approve refund.
2. Sistem create record di `wallet_transactions`:
   - type: `credit`
   - description: `Refund order ECO-xxx — {alasan}`
   - reference_type: `order_refund`
   - reference_id: order.id
   - amount: sesuai refund matrix (items_total + tip_amount, dikurangi penalti jika ada)
3. Saldo customer diupdate: `balance_after = balance_before + amount`.
4. Customer dapat notifikasi: "Refund Rp X untuk order ECO-xxx telah dikembalikan ke saldo Anda."
5. Jika refund karena UMKM cancel, saldo UMKM juga didebit sebagai penalti (amount = items_total + tip_amount + delivery_fee).
6. delivery_fee (ongkir) TIDAK dipotong dari UMKM wallet jika order dibatalkan sebelum delivered.

36.3. Refund Flow (COD Payment)
COD tidak ada refund uang karena customer sudah bayar cash ke kurir. Yang terjadi:
1. Customer cancel sebelum delivery: order dibatalkan. Customer sudah bayar cash ke kurir, uang tidak bisa dikembalikan (kurir sudah terima). items_total akan dikredit ke UMKM saat settlement.
2. Customer cancel setelah picked_up: customer sudah bayar cash. Kurir tetap dapat base_pay + tip. items_total dikredit ke UMKM saat settlement.
3. Jika customer komplain dan admin approve refund: admin proses refund manual dari kas EcoKurir ke customer wallet (bukan dari kurir).

36.4. Admin Refund Approval
Untuk kasus di luar matrix standard (barang rusak, komplain customer):
1. Customer hubungi admin (via WhatsApp/call).
2. Admin verifikasi: cek order detail, foto POD, chat log.
3. Admin input refund di Dashboard: order_id, amount, alasan.
4. Jika amount > Rp 50.000: butuh approval super_admin (dual control).
5. Refund diproses -> saldo customer bertambah.

36.5. API Endpoints — Refund
POST /orders/{id}/refund (Auth: Admin) -> Proses refund manual. Body: { "amount": 50000, "reason": "Barang rusak saat pengiriman", "requires_approval": true }
POST /admin/refund/approve (Auth: Super Admin) -> Approve refund > Rp 50.000. Body: { "refund_id": 12 }
GET /admin/refunds (Auth: Admin) -> List semua refund yang diproses. Filter: ?status=pending&date_from=...&date_to=...

[SECTION 37] CUSTOMER ADDRESS MANAGEMENT
Bagian ini mendefinisikan bagaimana customer menyimpan, mengelola, dan memilih alamat pengiriman.

37.1. Address Book (Saved Addresses)
Customer bisa menyimpan multiple alamat untuk kemudahan repeat order.
Schema: tabel `customer_addresses` ada di Section 3 (ERD).

37.2. CS-05 (Customer Address Management Screen)
- URL: /customer/addresses
- Layout: Header "Alamat Tersimpan" + tombol "Tambah Alamat"
- List alamat: label, alamat lengkap, badge "Default", tombol edit/hapus/jadikan default
- Form tambah/edit alamat:
  - Label (dropdown: Rumah, Kantor, Kos, Lainnya)
  - Alamat lengkap (textarea)
  - Maps picker: customer bisa drop pin di peta untuk akurasi
  - Auto-detect zone: setelah pilih koordinat, sistem hitung zona dan tampilkan ongkir estimasi
  - Toggle "Jadikan Default"
- Max 10 alamat per customer

37.3. CS-03 Enhancement (Checkout with Address)
Di halaman checkout:
1. Customer pilih dari saved addresses ATAU input alamat baru.
2. Jika input baru: maps picker muncul untuk drop pin.
3. Sistem auto-detect zone berdasarkan koordinat UMKM -> koordinat customer.
4. Tampilkan ongkir yang sesuai zona.
5. Jika di luar Teras (> 5km): tampilkan warning "Di luar area pengiriman" dan disable checkout.

37.4. Zone Auto-Detection Logic
1. Hitung jarak Haversine dari titik tengah Teras Samarinda (-0.502, 117.153) ke alamat customer.
2. Jika jarak < 500m dan dalam area Teras: map ke zona berdasarkan koordinat spesifik.
3. Jika jarak 500m - 2km: `eksternal_close` (Rp 10.000).
4. Jika jarak 2km - 5km: `eksternal_far` (Rp 15.000).
5. Jika jarak > 5km: tolak order (di luar jangkauan).

37.5. API Endpoints — Address
GET /customer/addresses (Auth: Customer) -> List semua alamat tersimpan.
POST /customer/addresses (Auth: Customer) -> Tambah alamat baru. Body: { "label": "Kantor", "address": "...", "lat": -0.4982, "lng": 117.1456 }
PATCH /customer/addresses/{id} (Auth: Customer) -> Update alamat.
DELETE /customer/addresses/{id} (Auth: Customer) -> Hapus alamat.
POST /customer/addresses/{id}/set-default (Auth: Customer) -> Set alamat sebagai default.
POST /customer/addresses/detect-zone (Auth: Customer) -> Deteksi zona dari koordinat. Body: { "lat": -0.4982, "lng": 117.1456 } -> Return: { "zone_code": "eksternal_close", "flat_rate": 10000, "distance_km": 1.2 }

[SECTION 38] UMKM BUSINESS HOURS & AUTO-REJECT
Bagian ini mendefinisikan bagaimana jam operasional UMKM mempengaruhi penerimaan order.

38.1. Business Hours Configuration
UMKM bisa set jam buka per hari di Settings (UM-04).

Format di database (JSON di kolom `operating_hours`):
{
  "mon": { "open": "08:00", "close": "22:00", "is_open": true },
  "tue": { "open": "08:00", "close": "22:00", "is_open": true },
  "wed": { "open": "08:00", "close": "22:00", "is_open": true },
  "thu": { "open": "08:00", "close": "22:00", "is_open": true },
  "fri": { "open": "08:00", "close": "23:00", "is_open": true },
  "sat": { "open": "09:00", "close": "23:00", "is_open": true },
  "sun": { "open": "09:00", "close": "21:00", "is_open": true }
}

38.2. Auto-Reject Logic
1. Customer browse UMKM: jika di luar jam buka, tampilkan badge "Tutup" dan disable tombol order.
2. Jika customer sudah di halaman UMKM dan jam buka berubah (misal toko tutup lebih awal): tampilkan banner "Toko sedang tutup".
3. Order yang masuk saat toko tutup: auto-reject dengan notifikasi ke customer "UMKM sedang tutup. Silakan order lagi saat jam buka."
4. Manual override: UMKM bisa toggle "Buka" meskipun di luar jam operasional (misal ada event khusus).

38.3. Holiday/Special Hours
UMKM bisa set tanggal khusus tutup (libur). Schema: tabel `umkm_holidays` ada di Section 3 (ERD).

38.4. API Endpoints — Business Hours
GET /umkm/{id}/status (Public) -> Cek apakah UMKM sedang buka. Return: { "is_open": true, "next_open": "08:00", "next_close": "22:00", "is_holiday": false }
POST /umkm/holidays (Auth: UMKM) -> Tambah tanggal libur. Body: { "date": "2024-05-25", "reason": "Libur Idul Fitri" }
DELETE /umkm/holidays/{id} (Auth: UMKM) -> Hapus tanggal libur.

[SECTION 39] ADMIN USER MANAGEMENT UI SPECS
Bagian ini mendefinisikan screen specifications untuk admin mengelola semua user di sistem.

39.1. AD-03 (Admin User Management — Kurir)
- URL: /admin/kurir
- Layout: Header "Manajemen Kurir" + tombol "Tambah Kurir"
- Tabel kurir: nama, no HP, motor (plate), status (available/in_use/charging/maintenance), baterai, online/offline, total order bulan ini, rating, tombol aksi
- Aksi per kurir:
  - View detail: profil, riwayat shift, riwayat order, payout history
  - Force offline: ubah status jadi offline (emergency)
  - Reset password: generate password temporary
  - Revoke FCM token: force logout dari device
  - Deactivate: nonaktifkan akun kurir
  - Edit: ubah info motor, no HP
- Form tambah kurir: nama, no HP, password, motor plate, motor brand
- Filter: status, online/offline, baterai rendah

39.2. AD-04 (Admin User Management — UMKM)
- URL: /admin/umkm
- Layout: Header "Manajemen UMKM" + tombol "Tambah UMKM"
- Tabel UMKM: nama toko, pemilik, no HP, zona, status (aktif/nonaktif), total order bulan ini, rating, tombol aksi
- Aksi per UMKM:
  - View detail: profil, menu list, order history, wallet balance
  - Deactivate/Activate: nonaktifkan/aktifkan toko
  - Reset password: generate password temporary
  - Edit: ubah zona, kategori, info kontak
- Filter: zona, status, kategori

39.3. AD-05 (Admin User Management — Customer)
- URL: /admin/customers
- Layout: Header "Manajemen Customer"
- Tabel customer: nama, no HP, saldo wallet, total order, rating diberikan, tanggal registrasi
- Aksi: view detail (order history, address book, wallet transactions), deactivate, reset password
- Filter: saldo negatif (penalti belum lunas), total order

39.4. AD-06 (Admin Activity Log)
- URL: /admin/logs
- Layout: Header "Activity Log"
- Tabel log: timestamp, user (role + nama), action, details, IP address
- Filter: date range, user role, action type
- Export: CSV
- Auto-cleanup: log older than 90 hari dihapus

39.5. API Endpoints — Admin User Management
GET /admin/kurir (Auth: Admin) -> List semua kurir. Filter: ?status=available&online=true
POST /admin/kurir (Auth: Admin) -> Tambah kurir baru. Body: { "name": "Budi", "phone": "0812...", "password": "temp123", "motor_plate": "KT 1234 AB", "motor_brand": "Volta" }
PATCH /admin/kurir/{id} (Auth: Admin) -> Update info kurir.
POST /admin/kurir/{id}/reset-password (Auth: Admin) -> Reset password kurir. Return: { "temporary_password": "xyz123" }
POST /admin/kurir/{id}/force-logout (Auth: Admin) -> Revoke FCM token.
POST /admin/kurir/{id}/deactivate (Auth: Admin) -> Nonaktifkan kurir.
GET /admin/umkm (Auth: Admin) -> List semua UMKM.
POST /admin/umkm (Auth: Admin) -> Tambah UMKM baru.
PATCH /admin/umkm/{id} (Auth: Admin) -> Update info UMKM.
POST /admin/umkm/{id}/reset-password (Auth: Admin) -> Reset password UMKM.
POST /admin/umkm/{id}/deactivate (Auth: Admin) -> Nonaktifkan UMKM.
GET /admin/customers (Auth: Admin) -> List semua customer. Filter: ?negative_balance=true
GET /admin/logs (Auth: Admin) -> Activity log. Filter: ?date_from=...&date_to=...&role=kurir

[SECTION 40] DELIVERY FAILURE HANDLING
Bagian ini mendefinisikan如何处理 berbagai skenario pengiriman gagal.

40.1. Failure Scenarios & Handling

Skenario
Status Order
Aksi Kurir
Aksi Sistem
Finansial
Customer tidak ada di alamat (COD)
delivered_fail
Kurir foto bukti + input "Customer tidak ada"
Notifikasi ke customer + admin
Customer tetap bayar items_total + tip (sudah bayar cash). UMKM TIDAK kena ongkir.
Customer tidak ada di alamat (Wallet)
delivered_fail
Kurir foto bukti + input "Customer tidak ada"
Notifikasi ke customer, barang dibawa kembali ke UMKM
items_total + tip di-refund ke customer wallet. UMKM TIDAK kena ongkir.
Alamat salah/tidak ditemukan
in_transit -> returned
Kurir hubungi customer -> jika tidak bisa, kembali ke UMKM
Status: returned_to_umkm
items_total + tip di-refund ke customer wallet. UMKM TIDAK kena ongkir.
Barang rusak saat pengiriman
in_transit -> damaged
Kurir foto kerusakan + lapor ke admin
Status: damaged, trigger refund (Section 36)
Full refund items_total + tip ke customer. UMKM TIDAK kena ongkir. Kurir tidak dapat base pay.
Kurir kecelakaan di jalan
in_transit -> incident
Emergency contact admin
Status: incident, admin assign kurir baru untuk pickup barang
Base pay tetap untuk kurir lama, kurir baru dapat base pay juga. Customer tidak kena charge tambahan.
UMKM salah kirim barang
picked_up -> wrong_item
Customer komplain -> admin verifikasi
Status: wrong_item, trigger refund + return pickup
Full refund items_total + tip ke customer. UMKM kena penalti Rp 5.000. UMKM TIDAK kena ongkir.

40.2. delivered_fail Flow Detail
1. Kurir sampai di alamat customer -> customer tidak ada/tidak merespon.
2. Kurir klik "Customer Tidak Ada" -> wajib upload foto bukti (tampak depan alamat).
3. Status order: `delivered_fail`.
4. Sistem kirim notifikasi ke customer: "Kurir sudah sampai di alamat Anda tetapi Anda tidak ditemukan. Order ditandai sebagai gagal."
5. Untuk COD: customer sudah bayar cash items_total + tip ke kurir. Uang tetap milik kurir (base pay + tip). items_total akan dikredit ke UMKM saat settlement. UMKM TIDAK kena ongkir.
6. Untuk Wallet: items_total + tip di-refund ke customer wallet. Kurir tetap dapat base_pay. UMKM TIDAK kena ongkir.
7. Admin bisa override: jika customer komplain dengan bukti, admin bisa proses refund partial.

40.3. returned_to_umkm Flow
1. Kurir tidak bisa menemukan alamat setelah 2x hubungi customer.
2. Kurir klik "Kembali ke UMKM" -> status: `returned_to_umkm`.
3. Kurir antar barang kembali ke UMKM asal.
4. UMKM konfirmasi terima barang kembali.
5. Finansial: items_total + tip di-refund ke customer wallet (wallet payment) atau customer tetap bayar (COD). UMKM TIDAK kena ongkir. Kurir tetap dapat base_pay.

40.4. API Endpoints — Delivery Failure
POST /orders/{id}/report-failure (Auth: Kurir) -> Lapor kegagalan pengiriman. Body: multipart/form-data { "type": "customer_not_found", "photo": file, "notes": "..." } -> Return: { "success": true, "data": { "order_id", "status": "delivered_fail", "proof_url", "refund_amount": items_total + tip } }
POST /orders/{id}/return-to-umkm (Auth: Kurir) -> Kembalikan barang ke UMKM. Body: { "notes": "..." } -> Return: { "success": true, "data": { "order_id", "status": "returned_to_umkm", "refund_amount": items_total + tip } }
PATCH /umkm/orders/{id}/confirm-return (Auth: UMKM) -> Konfirmasi terima barang kembali. -> Return: { "success": true, "data": { "order_id", "status": "returned_to_umkm" } }
POST /admin/orders/{id}/override-failure (Auth: Admin) -> Override status failure. Body: { "new_status": "delivered", "reason": "Customer konfirmasi sudah terima" } -> Return: { "success": true, "data": { "order_id", "status": "delivered" } }

[SECTION 41] FRONTEND STATE STANDARDS
Bagian ini mendefinisikan standar UI state untuk semua screen di React Web dan Flutter App agar UX konsisten.

41.1. Loading States
- Skeleton loading untuk list data (UMKM list, order list, menu list).
- Skeleton pattern: 3 baris dengan animasi pulse, lebar bervariasi (80%, 60%, 90%).
- Loading spinner untuk action button saat proses (submit, confirm, upload).
- Page transition: fade-in 200ms saat navigasi antar halaman.

41.2. Empty States
Setiap list/screen yang tidak ada data harus menampilkan empty state:
- Icon ilustrasi (SVG, warna muted)
- Judul: "Belum ada {data}"
- Deskripsi singkat: "{Data} akan muncul di sini setelah {kondisi}"
- CTA button (jika applicable): "Buat Order Pertama", "Tambah Menu", dll

Contoh per role:
- Customer Orders: "Belum ada pesanan" + "Mulai belanja dari UMKM favorit Anda" + CTA ke /customer/home
- UMKM Orders: "Belum ada order masuk" + "Order akan muncul saat customer memesan dari toko Anda"
- Kurir History: "Belum ada pengiriman" + "Mulai shift dan terima order pertama Anda" + CTA ke /kurir/home
- Admin Finance: "Belum ada transaksi" + "Transaksi akan muncul setelah order pertama selesai"

41.3. Error States
- Network error: "Tidak bisa terhubung ke server. Periksa koneksi internet Anda." + tombol "Coba Lagi"
- Server error (5xx): "Terjadi kesalahan di server. Tim kami sedang memperbaiki." + tombol "Coba Lagi"
- Auth error (401): "Sesi Anda telah berakhir. Silakan login kembali." + redirect ke login
- Permission error (403): "Anda tidak memiliki akses ke halaman ini." + tombol "Kembali"
- Form validation error: inline error message di bawah field yang salah, warna merah, icon ⚠️

41.4. Toast/Notification Standards
- Success (hijau): muncul 3 detik, auto-dismiss
- Error (merah): muncul 5 detik, manual dismiss
- Info (biru): muncul 4 detik, auto-dismiss
- Warning (kuning): muncul 5 detik, manual dismiss
- Max 3 toast visible sekaligus, yang baru masuk antri di bawah

41.5. Button States
- Default: solid color, rounded-xl, font-semibold
- Loading: spinner di dalam button, text tetap visible, disabled
- Disabled: opacity 50%, cursor not-allowed
- Hover: scale 1.02, shadow increase
- Active/Pressed: scale 0.98
- Danger: border merah, text merah, hover:bg merah muda

41.6. Pagination Standards
- Default: 20 items per halaman
- Max: 100 items per halaman
- Pagination UI: "Previous" + page numbers (max 5 visible) + "Next"
- Infinite scroll untuk mobile app (Flutter)
- "Showing X-Y of Z results" di atas list

41.7. Responsive Breakpoints
- Mobile: < 640px (single column, bottom nav)
- Tablet: 640px - 1024px (2 columns, sidebar collapsible)
- Desktop: > 1024px (3 columns, sidebar fixed)
- Semua screen harus tested di 3 breakpoint ini

[SECTION 42] IN-APP NOTIFICATION CENTER
Bagian ini mendefinisikan sistem notifikasi internal di dalam aplikasi (selain push notification FCM).

42.1. Notification Data Model
Schema: tabel `notifications` ada di Section 3 (ERD).

42.2. Notification Screen (Semua Role)
- URL: /{role}/notifications
- Layout: Header "Notifikasi" + badge jumlah unread + tombol "Tandai Semua Dibaca"
- List notifikasi: icon (sesuai type), judul, body, waktu relatif ("5 menit lalu"), badge unread
- Tap notifikasi: navigate ke halaman terkait (order detail, wallet, dll)
- Filter: Semua / Belum Dibaca
- Auto-cleanup: notifikasi older than 30 hari dihapus (Section 16)

42.3. Notification Types per Role

Customer:
- order_created: "Order ECO-xxx berhasil dibuat"
- courier_assigned: "Kurir {name} sedang menuju lokasi Anda"
- order_delivered: "Order ECO-xxx telah selesai. Beri rating!"
- order_cancelled: "Order ECO-xxx dibatalkan. {reason}"
- refund_processed: "Refund Rp X untuk order ECO-xxx telah dikembalikan"
- low_balance: "Saldo Anda hampir habis. Silakan top up."

UMKM:
- new_order: "Order baru dari {customer} — {items_count} item"
- courier_assigned: "Kurir {name} sedang menuju toko Anda"
- courier_picked_up: "Kurir {name} telah mengambil pesanan"
- order_returned: "Pesanan ECO-xxx dikembalikan ke toko Anda"
- low_balance: "Saldo UMKM Anda hampir habis."

Kurir:
- new_order: "Order baru! {shop_name} -> {zone}, Rp {fee}"
- order_cancelled: "Order ECO-xxx dibatalkan oleh customer"
- shift_ended: "Shift Anda telah berakhir. Total: {total_orders} order"
- payout_approved: "Withdrawal Rp X telah disetujui"
- payout_rejected: "Withdrawal Rp X ditolak. {reason}"

Admin:
- low_battery_alert: "Motor {plate} baterai tersisa {percent}%"
- courier_offline: "Kurir {name} offline. {reason}"
- new_umkm_registered: "UMKM {name} telah ditambahkan"
- settlement_shortage: "Setoran kas Kurir {name} kurang Rp X"
- refund_request: "Refund request Rp X untuk order ECO-xxx"

42.4. API Endpoints — Notifications
GET /{role}/notifications (Auth: User) -> List notifikasi. Filter: ?is_read=false&page=1&per_page=20
GET /notifications/unread-count (Auth: User) -> Return { "count": 5 }
PATCH /notifications/{id}/read (Auth: User) -> Tandai notifikasi sebagai dibaca.
PATCH /notifications/read-all (Auth: User) -> Tandai semua notifikasi sebagai dibaca.
DELETE /notifications/{id} (Auth: User) -> Hapus notifikasi.

[SECTION 43] AUDIT KELENGKAPAN & GAP ANALYSIS
Bagian ini adalah hasil audit menyeluruh terhadap seluruh dokumen untuk memastikan tidak ada gap sebelum development dimulai.

43.1. Audit Flow End-to-End

Role
Flow
Status
Catatan
Customer
Login OTP
✅
Section 6.4.A, Section 26
Customer
Browse UMKM (search, filter, kategori, rating)
✅
CS-01, Section 6.4.B
Customer
Lihat menu UMKM
✅
CS-02, Section 6.4.B
Customer
Cart (add, update qty, remove)
✅
Implicit di order creation
Customer
Checkout (pilih alamat, pembayaran, estimasi ongkir)
✅
CS-03, Section 37
Customer
Address book (simpan, edit, hapus, default)
✅
Section 37
Customer
Zone auto-detect + ongkir kalkulasi
✅
Section 37.4, Section 6.1
Customer
Bayar Wallet (saldo terpotong)
✅
Section 6.4.D, Section 3 (wallet_transactions)
Customer
Bayar COD (bayar saat terima)
✅
Section 6.3
Customer
Tracking kurir real-time (peta + timeline)
✅
CS-04, Section 21, Section 6.4.E
Customer
Terima barang
✅
Section 6.2
Customer
Rating & review
✅
Section 6.4.B
Customer
Cancel order (dengan penalti sesuai status)
✅
Section 6.2, Section 36
Customer
Refund (auto ke wallet)
✅
Section 36
Customer
Wallet topup (QRIS)
✅
Section 6.4.D
Customer
Notifikasi (in-app + push)
✅
Section 42, Section 11
UMKM
Login OTP
✅
Section 6.4.A, Section 26
UMKM
Terima notif order baru
✅
Section 42, Section 21, Section 11
UMKM
Lihat detail order
✅
UM-02, Section 6.4.C
UMKM
Konfirmasi pesanan siap -> trigger dispatch
✅
UM-02, Section 6.4.C
UMKM
Kelola menu (CRUD, toggle, bulk, foto)
✅
Section 35.2
UMKM
Settings (profil, jam buka, deskripsi, foto)
✅
Section 35.3, UM-04
UMKM
Business hours (per hari, holiday, auto-reject)
✅
Section 38
UMKM
Toggle buka/tutup manual override
✅
Section 38.2
UMKM
Wallet (saldo, topup QRIS, mutasi)
✅
Section 3, Section 6.4.D
UMKM
Invoice/riwayat ongkir
✅
Section 3 (P1), wallet_transactions
UMKM
Lihat semua pesanan (filter, status)
✅
Section 6.4.C
UMKM
Konfirmasi terima barang kembali (return flow)
✅
Section 40.3, 40.4
UMKM
Notifikasi (in-app + push)
✅
Section 42, Section 11
Kurir
Login (phone + password)
✅
Section 6.4.A, Section 26
Kurir
Start shift (input baterai)
✅
KR-01, Section 3 (kurir_shifts)
Kurir
Toggle Online/Offline (auto-offline jika baterai < 20%)
✅
KR-01, Section 2 (Low Battery Logic)
Kurir
Terima notif order baru (FCM)
✅
Section 11, Section 42
Kurir
Accept order
✅
Section 6.4.C
Kurir
4-step delivery (Menuju UMKM -> Foto Pickup -> Mengantar -> Foto Delivery)
✅
KR-02, Section 6.4.C, Section 20
Kurir
GPS tracking (adaptive interval: 3s/10s/30s)
✅
Section 6.4.C, Section 31.3
Kurir
Input COD amount saat delivery
✅
Section 6.3, Section 22.3
Kurir
Report failure (customer tidak ada, alamat salah, barang rusak)
✅
Section 40, 40.4
Kurir
Return barang ke UMKM
✅
Section 40.3, 40.4
Kurir
End shift (input baterai akhir, summary COD)
✅
Section 34.2, 34.5
Kurir
Wallet (base pay, tip, bonus, withdrawal)
✅
Section 34.3, 34.4, 34.5
Kurir
Report maintenance (ubah status motor)
✅
Section 6.4.C, Section 3 (motor_maintenance_logs)
Kurir
Riwayat order
✅
Section 6.4.C
Kurir
Offline handling (local queue, auto-sync)
✅
Section 12
Kurir
Notifikasi (in-app + push)
✅
Section 42, Section 11
Admin
Login (email + password, 2FA optional)
✅
Section 17, Section 26
Admin
Live map (kurir bergerak real-time, warna = baterai)
✅
AD-01, Section 21
Admin
Fleet management (force offline, edit motor)
✅
AD-01, Section 6.4.C
Admin
Semua pesanan (customer + UMKM, filter, override)
✅
AD-02, Section 40.4
Admin
Finance (rekonsiliasi, setor kas, export)
✅
AD-02, Section 34.2, 34.5
Admin
User management Kurir (CRUD, reset pw, deactivate, force logout)
✅
Section 39.1, 39.5
Admin
User management UMKM (CRUD, reset pw, deactivate)
✅
Section 39.2, 39.5, 35.5
Admin
User management Customer (view, deactivate, reset pw)
✅
Section 39.3, 39.5
Admin
Activity log (filter, export, auto-cleanup)
✅
Section 39.4, 39.5
Admin
Refund approval (dual control > Rp 50.000)
✅
Section 36.4, 36.5
Admin
Settlement verifikasi (setoran kas kurir)
✅
Section 34.2, 34.5, 34.6
Admin
Notifikasi (in-app + push alert)
✅
Section 42, Section 11

43.2. Audit Database Schema — Missing Fields

Tabel
Field Missing
Solusi
orders
tip_amount decimal(10,2) [default: 0]
Ditambahkan untuk tip dari customer ke kurir
orders
rating int [nullable, 1-5]
Ditambahkan untuk rating customer setelah delivery
orders
review text [nullable]
Ditambahkan untuk review text customer
orders
tip_amount decimal(10,2) [default: 0]
Ditambahkan untuk tip dari customer ke kurir
umkm_profiles
operating_hours json [nullable]
Ditambahkan untuk jam buka per hari (Section 38)
umkm_profiles
description text [nullable]
Ditambahkan untuk deskripsi toko
umkm_profiles
cover_photo_path string [nullable]
Ditambahkan untuk foto cover toko
users
email varchar(255) [unique, nullable]
Ditambahkan untuk admin login (Section 17)
kurir_shifts
total_cod_cash decimal(15,2) [default: 0]
Sudah ada ✅
kurir_shifts
total_base_pay decimal(15,2) [default: 0]
Ditambahkan untuk hitung base pay kurir
motors
assigned_kurir_id bigint [nullable]
Sudah ada (current_kurir_id) ✅

43.3. Audit Technical Components

Komponen
Status
Catatan
Architecture diagram
✅
Section 2
Tech stack
✅
Laravel, Flutter, React, PostgreSQL, Redis, MinIO
ERD (semua tabel)
✅
Section 3 + Section 34, 35, 37, 38, 42
API contracts (semua endpoint)
✅
Section 6.4, 34.5, 35.4, 36.5, 37.5, 38.4, 39.5, 40.4, 42.4
WebSocket payloads
✅
Section 21
Security (wallet lock, fake GPS, OTP, EXIF, PII mask)
✅
Section 5
Rate limiting (per endpoint group)
✅
Section 19
File upload (pre-signed URL, compression, EXIF strip)
✅
Section 20
CI/CD pipeline
✅
Section 7
Monitoring & logging
✅
Section 8
Backup & disaster recovery
✅
Section 14
Third-party services
✅
Section 15
Data retention
✅
Section 16
Session & token management
✅
Section 26
App Store deployment
✅
Section 27
Legal & compliance (PDPL)
✅
Section 28
API versioning
✅
Section 29
Troubleshooting runbook
✅
Section 30
Technical risks & mitigation
✅
Section 31
Queue worker config
✅
Section 25
Scheduler commands
✅
Section 25
Environment variables
✅
Section 13
Pre-launch checklist
✅
Section 33
Glossary
✅
Section 32
Offline handling (Flutter)
✅
Section 12
Push notification (FCM)
✅
Section 11
Error response format
✅
Section 9
Pagination standard
✅
Section 9
Webhook security
✅
Section 9
Development conventions
✅
Section 10
Testing strategy
✅
Section 23
Performance SLA
✅
Section 24
Caching strategy
✅
Section 24
Admin roles & permissions
✅
Section 17
DB migration & seeding
✅
Section 18

43.4. Kesimpulan Audit
- **Flow**: Semua 4 role (Customer, UMKM, Kurir, Admin) memiliki flow end-to-end lengkap dari login sampai selesai. State machine order mencakup 13 status dengan transition diagram lengkap.
- **Database**: 24 tabel lengkap dengan indexes (25+), CHECK constraints (17+), CASCADE rules, soft delete, idempotency columns. Tidak ada tabel missing.
- **API**: 103 endpoint terdefinisi dengan request/response format. 10 contoh lengkap di Section 22 (login, browse UMKM, create order, confirm, proof-delivered, topup, fleet telemetry, cancel, GPS, failure).
- **Technical**: Docker compose, NGINX config (WebSocket upgrade, SSL, security headers, rate limiting), SSL auto-renewal, Redis persistence, WebSocket horizontal scaling (Redis adapter), DB connection pool (55 total, PostgreSQL max 100), PHP-FPM tuning, CDN config, DNS setup semua lengkap.
- **Security**: bcrypt cost 12, CORS specifics (3 origins, no wildcard), XSS prevention (htmlspecialchars + CSP), HTTPS/HSTS enforcement, security headers (7 headers), 2FA TOTP + backup codes, incident response plan (6 steps), data masking implementation, password policy semua sudah ada.
- **Integration**: Provider decisions final — Midtrans (payment, QRIS, webhook HMAC-SHA256), Mapbox (maps, geocoding, offline tiles), Fonnte (WA OTP + SMS fallback), Resend (email), Sentry (error tracking). Webhook payload format, signature verification, QRIS expiry handling (15 min), FCM service account JSON setup semua jelas.
- **Business Logic**: Dispatch tiebreaker (idle time -> current_orders -> battery), order code algo (Redis INCR per-day WITA), shift end mid-order (reject), all kurir offline (15 min auto-cancel), duplicate order prevention (idempotency_key), COD validation (>= grand_total), tip handling (COD=cash, Wallet=deduct), menu price lock (order_items.price), UMKM close with active orders (process existing, reject new), order timeout (pending 10 min, searching_courier 15 min), battery re-activation (>= 25%), max 1 concurrent order per kurir semua sudah didefinisikan.
- **UI/UX**: 43 screen spec (CS-01 s/d CS-12, UM-01 s/d UM-08, KR-01 s/d KR-07, AD-01 s/d AD-14). Design system defined (colors, typography, spacing, border radius, shadows, icons). State standards di Section 41.
- **Infrastructure**: Server OS (Ubuntu 22.04), Docker compose (7 services), NGINX config, SSL auto-renewal, Redis persistence (RDB + AOF), CDN (Cloudflare), DNS (4 records), PHP-FPM tuning, cron server (primary only), blue-green deployment semua lengkap.
- **Queue & Scheduler**: 5 queue workers (default, gps, photos, dispatch, reports). 12 scheduled commands termasuk order:stale-cleanup, notification:cleanup, activity-log:cleanup, refund:process, kurir:bonus-calculate, settlement:auto-match.
- **Scheduled Commands**: Updated dengan 12 commands termasuk yang baru untuk cleanup, refund processing, bonus calculation, dan settlement auto-match.

Dokumen ini **READY FOR DEVELOPMENT**. Semua gap yang teridentifikasi telah ditutup. Developer bisa mulai coding tanpa ambiguitas.

[SECTION 44] FEATURE PRIORITY ROADMAP
Bagian ini mengurutkan semua fitur berdasarkan prioritas implementasi agar development bisa berjalan terstruktur.

P0 — CRITICAL (Wajib ada untuk launch, blocking fitur lain)
1. Auth & User Management (login OTP customer/UMKM, login password kurir/admin)
2. Database schema + migration + seeder (semua tabel di Section 3 + 34 + 35 + 37 + 38 + 42)
3. UMKM browse + menu display (Customer bisa lihat toko dan katalog)
4. Order creation + checkout (Customer buat order, pilih alamat, bayar)
5. UMKM order management (terima, konfirmasi siap)
6. Smart dispatch (auto-assign kurir online terdekat)
7. Kurir order execution (4-step delivery + foto POD)
8. Order tracking real-time (GPS WebSocket ke Customer/UMKM/Admin)
9. Wallet topup + payment (QRIS, saldo terpotong saat order)
10. Order state machine + cancellation rules (Section 6.2)
11. Battery logging + auto-offline < 20%
12. Kurir shift management (start/end, input baterai)
13. Admin telemetry dashboard (live map + fleet grid)
14. Admin order management (view semua order, override)
15. Admin finance (setor kas kurir, rekonsiliasi COD)
16. Zone-based ongkir calculation (Section 6.1)
17. Proof of Delivery photo upload (Section 20)
18. Rating & review setelah delivery
19. Push notification (FCM) untuk order events
20. In-app notification center (Section 42)

P1 — IMPORTANT (Penting untuk operasional, bisa setelah P0 stabil)
1. UMKM menu CRUD management (Section 35.2)
2. UMKM settings + business hours (Section 35.3, 38)
3. Customer address book (saved addresses, Section 37)
4. Refund & reversal flow (Section 36)
5. Delivery failure handling (Section 40)
6. Kurir wallet + payout + withdrawal (Section 34.3, 34.4)
7. Admin user management (kurir/UMKM/customer CRUD, Section 39)
8. Admin activity log (Section 39.4)
9. UMKM invoice generator / export riwayat ongkir
10. Motor maintenance log (Section 3, P1)
11. Kurir compensation model implementation (base pay, bonus, Section 34.1)
12. Adaptive GPS interval (Section 31.3)
13. Offline handling Flutter (local queue, auto-sync, Section 12)
14. Admin refund approval (dual control > Rp 50.000)
15. UMKM holiday/special hours (Section 38.3)
16. Frontend state standards (loading, empty, error states, Section 41)
17. Export Excel/CSV (finance, orders, activity log)
18. Customer wallet topup history + mutation
19. UMKM wallet topup history + mutation
20. Kurir payout history + withdrawal history

P2 — ENHANCEMENT (Nice to have, meningkatkan UX dan efisiensi)
1. PWA for customer web (service worker, offline cache, install prompt)
2. SEO optimization (meta tags, sitemap, structured data)
3. Deep linking (share order tracking URL, public tracking page)
4. Analytics integration (Mixpanel/GA4, event tracking)
5. Dark mode (dual-theme design system)
6. Promo/Discount/Coupon system (code validation, usage limits)
7. Voice call customer-kurir (in-app VoIP via Twilio/Vonage)
8. Route optimization untuk kurir (routing algorithm, traffic data)
9. Multi-UMKM order (1 order, banyak toko)
10. Real-time chat customer-kurir (WebSocket chat)
11. Loyalty program / points (points engine, redemption)
12. Subscription plan untuk UMKM (tier management, feature gating)
13. Multi-city expansion (multi-tenant architecture)
14. Public API untuk 3rd party (API key management, rate limiting per partner)
15. Batch delivery (kurir ambil banyak order sekaligus)
16. Advanced reporting (dashboard analytics, charts, trends)
17. Customer order favorites (re-order cepat)
18. UMKM featured items promotion
19. Admin bulk operations (bulk deactivate, bulk reset password)
20. Automated daily/weekly report email ke stakeholder

[FINAL SIGN-OFF]
Dokumen ini telah ditinjau dan disetujui untuk memulai fase Development & Production.

Role
Name
Signature
Date
Project Manager
........................
........................
........
Tech Lead / Architect
........................
........................
........
Stakeholder (EcoKurir)
........................
........................
........

(End of Master Technical Document)