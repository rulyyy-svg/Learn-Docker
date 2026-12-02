# Docker Compose

> Catatan belajar tentang Docker Compose, networking, health check, database container, volume, dan environment variables.

## Daftar Isi

- [1. Pengenalan Docker Compose](#1-pengenalan-docker-compose)
- [2. Mengapa Menggunakan Docker Compose?](#2-mengapa-menggunakan-docker-compose)
- [3. Cara Kerja Docker Compose](#3-cara-kerja-docker-compose)
- [4. Struktur Dasar compose.yaml](#4-struktur-dasar-composeyaml)
- [5. Perintah Docker Compose](#5-perintah-docker-compose)
- [6. Docker vs. Docker Compose](#6-docker-vs-docker-compose)
- [7. Networking, Hostname, Port, Health Check, dan depends_on](#7-networking-hostname-port-health-check-dan-depends_on)
- [8. Database Container](#8-database-container)
- [9. Volumes](#9-volumes)
- [10. Environment Variables dan File .env](#10-environment-variables-dan-file-env)
- [11. Contoh Arsitektur Aplikasi](#11-contoh-arsitektur-aplikasi)
- [12. Contoh compose.yaml Lengkap](#12-contoh-composeyaml-lengkap)

---

## 1. Pengenalan Docker Compose

**Docker Compose** adalah alat untuk menjalankan dan mengelola beberapa aplikasi atau layanan (*service/container*) Docker sekaligus menggunakan satu file konfigurasi.

Agar lebih mudah dipahami, bayangkan kita sedang mengelola sebuah restoran:

| Komponen | Analogi Restoran |
|---|---|
| Frontend | Pelayan yang menerima pesanan |
| Backend | Dapur yang memproses pesanan |
| Database | Gudang yang menyimpan bahan makanan |
| Docker | Wadah tempat masing-masing bagian bekerja |
| Docker Compose | Manajer yang mengatur semuanya agar berjalan bersama |

## 2. Mengapa Menggunakan Docker Compose?

1. **Mengurangi perintah manual.** Tanpa Compose, menjalankan beberapa layanan membutuhkan banyak perintah yang panjang, mudah terlupakan, dan rawan salah ketik.
2. **Konfigurasi terpusat.** Semua layanan, jaringan, dan volume dapat ditulis dalam satu file YAML.
3. **Satu perintah untuk menjalankan aplikasi.** Gunakan `docker compose up` untuk menjalankan layanan dan `docker compose down` untuk menghentikannya.
4. **Mudah dikelola melalui Git.** File konfigurasi dapat disimpan di repository sehingga perubahan bisa dilihat, ditinjau, dan dikembalikan (*rollback*).
5. **Lingkungan lebih konsisten.** Anggota tim dapat menggunakan konfigurasi yang sama setelah melakukan clone repository.

## 3. Cara Kerja Docker Compose

Docker Compose membaca file konfigurasi bernama `compose.yaml` atau `docker-compose.yml`. File tersebut mendefinisikan layanan yang dibutuhkan aplikasi beserta konfigurasi masing-masing.

Alur sederhananya:

1. Buat file `compose.yaml`.
2. Definisikan service, image atau Dockerfile, port, environment, network, dan volume.
3. Jalankan `docker compose up`.
4. Docker Compose membuat dan menjalankan resource yang dibutuhkan.

## 4. Struktur Dasar `compose.yaml`

Contoh sederhana aplikasi React, ASP.NET Core, dan SQL Server:

```yaml
services:
  frontend:
    build: ./frontend
    ports:
      - "3000:3000"
    depends_on:
      - backend

  backend:
    build: ./backend
    ports:
      - "5000:8080"
    environment:
      ConnectionStrings__DefaultConnection: "Server=database;Database=MyApp;User Id=sa;Password=YourStrong!Pass123;TrustServerCertificate=True"
    depends_on:
      - database

  database:
    image: mcr.microsoft.com/mssql/server:2022-latest
    environment:
      ACCEPT_EULA: "Y"
      MSSQL_SA_PASSWORD: "YourStrong!Pass123"
    ports:
      - "1433:1433"
    volumes:
      - sql_data:/var/opt/mssql

volumes:
  sql_data:
```

### Fungsi bagian utama

| Bagian | Fungsi |
|---|---|
| `services` | Tempat mendefinisikan layanan yang akan dijalankan |
| `build` | Lokasi Dockerfile untuk membangun image |
| `image` | Image Docker yang digunakan |
| `ports` | Menghubungkan port komputer (*host*) dengan port container |
| `environment` | Mengatur variabel lingkungan aplikasi |
| `volumes` | Menghubungkan penyimpanan ke container |
| `depends_on` | Mengatur ketergantungan dan urutan startup antar-service |

## 5. Perintah Docker Compose

| Perintah | Fungsi |
|---|---|
| `docker compose up` | Membuat dan menjalankan semua service |
| `docker compose up -d` | Menjalankan service di background |
| `docker compose down` | Menghentikan dan menghapus container serta network yang dibuat Compose |
| `docker compose ps` | Melihat status container |
| `docker compose logs` | Melihat log aplikasi |
| `docker compose build` | Membangun atau membangun ulang image |

> **Catatan:** `docker compose down` tidak menghapus named volume secara default. Gunakan `docker compose down -v` jika memang ingin menghapus volume beserta datanya.

## 6. Docker vs. Docker Compose

| Docker | Docker Compose |
|---|---|
| Dapat mengelola container satu per satu | Mengelola beberapa service sekaligus |
| Container dijalankan menggunakan perintah Docker | Service didefinisikan dalam satu file konfigurasi |
| Cocok untuk menjalankan container secara individual | Cocok untuk aplikasi yang terdiri dari frontend, backend, dan database |

## 7. Networking, Hostname, Port, Health Check, dan `depends_on`

Dalam Docker Compose, konfigurasi ini membantu container saling berkomunikasi dan mengatur kesiapan serta urutan startup.

Misalnya, aplikasi memiliki tiga container:

- **Frontend** — mengirim permintaan ke backend.
- **Backend** — memproses permintaan dan mengambil data dari database.
- **Database** — menyimpan data aplikasi.

### 7.1 Networking

Network memungkinkan beberapa container berkomunikasi satu sama lain.

```yaml
services:
  backend:
    build: ./backend
    networks:
      - app-network

  database:
    image: mcr.microsoft.com/mssql/server:2022-latest
    networks:
      - app-network

networks:
  app-network:
    driver: bridge
```

Pada contoh tersebut, `backend` dan `database` berada dalam network yang sama sehingga dapat saling berkomunikasi.

### 7.2 Hostname

**Hostname** adalah nama atau alamat yang digunakan untuk mengenali container di dalam jaringan Docker.

Docker Compose menyediakan DNS internal. Karena itu, container dapat mengakses service lain menggunakan nama service sebagai hostname.

Contoh:

```yaml
services:
  backend:
    build: ./backend

  database:
    image: mysql:8
```

Dari container `backend`, database dapat dituju menggunakan hostname `database`.

**Ingat:** nama service dapat digunakan sebagai hostname oleh container lain yang terhubung ke network yang sama.

### 7.3 Port

**Port** adalah jalur komunikasi yang digunakan aplikasi untuk menerima atau mengirim data.

Contoh:

```yaml
ports:
  - "8080:80"
```

Format tersebut adalah:

```text
HOST_PORT:CONTAINER_PORT
```

Artinya, ketika membuka `http://localhost:8080`, Docker meneruskan koneksi ke port `80` di dalam container.

Perbedaan `ports` dan `expose`:

- `ports`: memublikasikan port container melalui host.
- `expose`: mendeklarasikan port internal untuk komunikasi antar-service tanpa memublikasikannya ke host.

### 7.4 Health Check

**Health Check** adalah mekanisme untuk memeriksa apakah container benar-benar sehat dan siap digunakan.

Database mungkin sudah berjalan, tetapi masih melakukan proses inisialisasi. Tanpa pemeriksaan kesiapan, backend dapat mencoba terhubung terlalu cepat.

Contoh menggunakan MySQL:

```yaml
services:
  database:
    image: mysql:8
    environment:
      MYSQL_ROOT_PASSWORD: password
    healthcheck:
      test: ["CMD", "mysqladmin", "ping", "-h", "localhost"]
      interval: 10s
      timeout: 5s
      retries: 5
      start_period: 20s
```

Fungsi konfigurasi Health Check:

| Konfigurasi | Fungsi |
|---|---|
| `test` | Perintah untuk memeriksa kesehatan container |
| `interval` | Jarak waktu antar-pemeriksaan |
| `timeout` | Batas waktu setiap pemeriksaan |
| `retries` | Jumlah kegagalan sebelum dinyatakan tidak sehat |
| `start_period` | Masa toleransi saat container baru dimulai |

Status Health Check:

- `starting`: masih dalam masa pemeriksaan awal.
- `healthy`: pemeriksaan berhasil.
- `unhealthy`: pemeriksaan gagal sesuai batas percobaan.

### 7.5 `depends_on`

`depends_on` digunakan untuk mengatur ketergantungan dan urutan startup antar-service.

Contoh:

```yaml
services:
  backend:
    build: ./backend
    depends_on:
      - database

  database:
    image: mysql:8
```

Pada contoh tersebut, Compose akan memulai service `database` sebelum `backend`.

**Hal penting:** `depends_on` dalam bentuk sederhana hanya mengatur urutan startup. Pengaturan ini tidak memastikan database sudah siap menerima koneksi.

Untuk menunggu sampai database berstatus `healthy`, gunakan Health Check bersama `condition: service_healthy`:

```yaml
services:
  backend:
    build: ./backend
    depends_on:
      database:
        condition: service_healthy

  database:
    image: mysql:8
    environment:
      MYSQL_ROOT_PASSWORD: password
    healthcheck:
      test: ["CMD", "mysqladmin", "ping", "-h", "localhost"]
      interval: 10s
      timeout: 5s
      retries: 5
```

Dengan konfigurasi tersebut, backend menunggu sampai Health Check database berhasil.

### 7.6 Ringkasan

| Istilah | Pengertian Sederhana |
|---|---|
| Networking | Menghubungkan container satu sama lain |
| Hostname | Nama untuk mengenali container tujuan |
| Port | Jalur komunikasi aplikasi |
| Health Check | Memeriksa apakah container sehat dan siap |
| `depends_on` | Mengatur urutan startup container |

Cara mudah mengingat:

- **Networking** = siapa yang bisa terhubung?
- **Hostname** = container mana yang ingin dituju?
- **Port** = lewat jalur mana?
- **Health Check** = apakah container sudah sehat?
- **`depends_on`** = service mana yang perlu dimulai lebih dahulu?

## 8. Database Container

**Database Container** adalah container Docker yang menjalankan aplikasi database, seperti MySQL, PostgreSQL, SQL Server, atau MongoDB.

Sederhananya, database berjalan di dalam lingkungan container Docker.

### Alur kerja

1. Pengguna memasukkan data melalui frontend.
2. Frontend mengirim permintaan ke backend.
3. Backend memproses permintaan.
4. Backend menyimpan atau mengambil data dari database container.
5. Database mengirimkan hasilnya kembali ke backend.

### Contoh database container MySQL

```yaml
services:
  database:
    image: mysql:8
    container_name: my-database
    restart: always
    environment:
      MYSQL_ROOT_PASSWORD: password123
      MYSQL_DATABASE: toko_online
    ports:
      - "3306:3306"
    volumes:
      - mysql_data:/var/lib/mysql

volumes:
  mysql_data:
```

Fungsi konfigurasi:

| Konfigurasi | Fungsi |
|---|---|
| `image` | Menggunakan image MySQL versi 8 |
| `container_name` | Memberikan nama container |
| `restart` | Mengatur kebijakan restart container |
| `environment` | Mengatur password dan nama database |
| `ports` | Membuka akses MySQL melalui port 3306 |
| `volumes` | Menjaga data database tetap tersimpan |

## 9. Volumes

**Volume** adalah mekanisme penyimpanan data yang memungkinkan data tetap tersimpan meskipun container dihentikan, dihapus, atau dibuat ulang.

Sederhananya, volume berfungsi seperti hard disk tambahan untuk container Docker.

### 9.1 Mengapa Membutuhkan Volume?

Misalnya, database MySQL menyimpan data pengguna, produk, dan transaksi.

- **Tanpa volume:** data yang hanya tersimpan di writable layer container akan hilang ketika container dihapus.
- **Dengan volume:** data tetap tersimpan meskipun container dihapus dan dibuat ulang, selama volume tidak ikut dihapus.

### 9.2 Jenis-Jenis Penyimpanan

#### A. Named Volume

Named Volume adalah penyimpanan yang dibuat dan dikelola Docker menggunakan nama tertentu.

```yaml
services:
  database:
    image: mysql:8
    volumes:
      - mysql_data:/var/lib/mysql

volumes:
  mysql_data:
```

Keterangan:

- `mysql_data`: nama volume.
- `/var/lib/mysql`: lokasi penyimpanan data MySQL di dalam container.

Docker menghubungkan volume `mysql_data` ke direktori penyimpanan database. Jenis ini cocok untuk database.

#### B. Bind Mount

Bind Mount menghubungkan folder atau file dari komputer (*host*) langsung ke dalam container.

```yaml
services:
  backend:
    build: ./backend
    volumes:
      - ./backend:/app
```

Keterangan:

- `./backend`: folder di komputer.
- `/app`: folder di dalam container.

Perubahan pada folder `backend` di komputer akan terlihat di dalam container. Jenis ini umum digunakan untuk development.

#### C. tmpfs Mount

`tmpfs` adalah penyimpanan sementara yang berada di memori (RAM), bukan penyimpanan permanen.

```yaml
services:
  backend:
    image: nginx
    tmpfs:
      - /app/cache
```

Data di dalam `tmpfs` akan hilang ketika container dihentikan atau dihapus.

### 9.3 Perbandingan Jenis Volume

| Jenis | Lokasi Penyimpanan | Data Persisten? | Penggunaan Umum |
|---|---|---|---|
| Named Volume | Dikelola Docker | Ya | Database |
| Bind Mount | Folder komputer | Ya | Source code |
| tmpfs | RAM | Tidak | Cache sementara |

## 10. Environment Variables dan File `.env`

**Environment Variables** (variabel lingkungan) adalah variabel untuk menyimpan konfigurasi aplikasi agar nilai konfigurasi tidak perlu ditulis langsung di dalam kode program.

Contoh informasi yang dapat disimpan:

- Username database.
- Password database.
- Nama database.
- Port aplikasi.
- API Key.
- Environment aplikasi, seperti Development atau Production.

### 10.1 Mengapa Environment Variables Dibutuhkan?

Misalnya, aplikasi .NET membutuhkan connection string untuk terhubung ke SQL Server:

```text
Server=localhost;
Database=ASMARA;
User Id=sa;
Password=Password123;
```

Jika konfigurasi ditulis langsung di kode program, perubahan konfigurasi akan merepotkan.

Contohnya:

- Development menggunakan database lokal.
- Production menggunakan database server.
- Password database berubah.

Dengan Environment Variables, nilai konfigurasi dapat diubah tanpa mengubah kode program.

### 10.2 Mengatur Environment Variables di Compose

Contoh menggunakan MySQL:

```yaml
services:
  database:
    image: mysql:8
    environment:
      MYSQL_ROOT_PASSWORD: password123
      MYSQL_DATABASE: toko_online
      MYSQL_USER: admin
      MYSQL_PASSWORD: admin123
```

Fungsi setiap variabel:

| Environment Variable | Fungsi |
|---|---|
| `MYSQL_ROOT_PASSWORD` | Password administrator MySQL |
| `MYSQL_DATABASE` | Nama database yang dibuat |
| `MYSQL_USER` | Username database |
| `MYSQL_PASSWORD` | Password user database |

Ketika container dijalankan, MySQL membaca konfigurasi tersebut.

### 10.3 Menggunakan File `.env`

Konfigurasi juga dapat disimpan dalam file `.env`, lalu dipanggil dari `compose.yaml`.

Contoh file `.env`:

```dotenv
DB_PASSWORD=YourStrong!Pass123
```

Contoh pemakaian di `compose.yaml`:

```yaml
services:
  db:
    image: mcr.microsoft.com/mssql/server:2022-latest
    environment:
      ACCEPT_EULA: "Y"
      MSSQL_SA_PASSWORD: ${DB_PASSWORD}
```

> **Keamanan:** jangan commit file `.env` yang berisi password atau secret ke repository Git. Tambahkan `.env` ke `.gitignore`, dan sediakan `.env.example` yang berisi nama variabel tanpa nilai rahasia.

## 11. Contoh Arsitektur Aplikasi

Contoh berikut menggunakan empat service: SQL Server, ASP.NET Core, React, dan Mailpit.

### A. Database — SQL Server

Menyimpan data seperti akun pengguna, transaksi, aset, dan tiket maintenance.

```yaml
db:
  image: mcr.microsoft.com/mssql/server:2022-latest
  environment:
    ACCEPT_EULA: "Y"
    MSSQL_SA_PASSWORD: ${DB_PASSWORD}
  ports:
    - "1433:1433"
  volumes:
    - sql_data:/var/opt/mssql
```

### B. Backend — ASP.NET Core

Menjadi backend yang menghubungkan frontend dengan database dan layanan lainnya.

```yaml
asp:
  build: ./backend
  ports:
    - "5000:8080"
  environment:
    ASPNETCORE_ENVIRONMENT: Development
    ConnectionStrings__DefaultConnection: "Server=db;Database=ASMARA;User Id=sa;Password=${DB_PASSWORD};TrustServerCertificate=True"
  depends_on:
    - db
```

Pada konfigurasi .NET, `ConnectionStrings__DefaultConnection` digunakan untuk mengisi konfigurasi `ConnectionStrings:DefaultConnection`.

### C. Frontend — React

Menampilkan halaman login, dashboard, tabel, formulir, dan halaman aplikasi.

```yaml
react:
  build: ./frontend
  ports:
    - "3000:80"
  depends_on:
    - asp
```

Pengguna dapat membuka aplikasi melalui:

```text
http://localhost:3000
```

> Catatan: contoh port `3000:80` mengasumsikan hasil build React disajikan oleh Nginx atau web server lain yang mendengarkan pada port 80 di dalam container.

### D. SMTP — Mailpit

Mailpit menyediakan server email untuk pengujian pengiriman email dari backend.

Contohnya, backend dapat mengirim email pengujian untuk proses reset password atau notifikasi maintenance.

```yaml
smtp:
  image: axllent/mailpit:latest
  ports:
    - "1025:1025"
    - "8025:8025"
```

| Port | Fungsi |
|---|---|
| `1025` | SMTP untuk aplikasi mengirim email |
| `8025` | Web UI Mailpit untuk melihat email |

## 12. Contoh `compose.yaml` Lengkap

Contoh gabungan service SQL Server, ASP.NET Core, React, dan Mailpit:

```yaml
services:
  db:
    image: mcr.microsoft.com/mssql/server:2022-latest
    environment:
      ACCEPT_EULA: "Y"
      MSSQL_SA_PASSWORD: ${DB_PASSWORD}
    ports:
      - "1433:1433"
    volumes:
      - sql_data:/var/opt/mssql

  asp:
    build: ./backend
    ports:
      - "5000:8080"
    environment:
      ASPNETCORE_ENVIRONMENT: Development
      ConnectionStrings__DefaultConnection: "Server=db;Database=ASMARA;User Id=sa;Password=${DB_PASSWORD};TrustServerCertificate=True"
      Smtp__Host: smtp
      Smtp__Port: 1025
    depends_on:
      - db
      - smtp

  react:
    build: ./frontend
    ports:
      - "3000:80"
    depends_on:
      - asp

  smtp:
    image: axllent/mailpit:latest
    ports:
      - "1025:1025"
      - "8025:8025"

volumes:
  sql_data:
```

File `.env` yang diperlukan:

```dotenv
DB_PASSWORD=YourStrong!Pass123
```

Untuk menjalankan seluruh service:

```bash
docker compose up -d
```

Untuk melihat status container:

```bash
docker compose ps
```

Untuk melihat log:

```bash
docker compose logs
```

Untuk menghentikan service:

```bash
docker compose down
```

---

## Ringkasan

| Konsep | Inti yang Perlu Diingat |
|---|---|
| Docker Compose | Mengelola beberapa service melalui satu file konfigurasi |
| `services` | Mendefinisikan container aplikasi |
| Networking | Mengatur komunikasi antar-container |
| Hostname | Nama service dapat digunakan untuk mengakses service lain |
| Ports | Menghubungkan port host dan port container |
| Health Check | Memeriksa kesiapan container |
| `depends_on` | Mengatur urutan startup dan, dengan kondisi tertentu, menunggu service sehat |
| Database Container | Menjalankan database di dalam container |
| Volumes | Menyimpan data di luar lifecycle container |
| Environment Variables | Memisahkan konfigurasi dari kode aplikasi |
| `.env` | Menyimpan nilai variabel untuk interpolasi konfigurasi Compose |
