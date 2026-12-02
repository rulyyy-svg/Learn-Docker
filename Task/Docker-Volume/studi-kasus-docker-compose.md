# Studi Kasus Praktik: Mengapa Menggunakan Docker Compose?

## 1. Tujuan Praktik

Dalam latihan ini, kamu akan menjalankan sebuah aplikasi sederhana yang membutuhkan beberapa container sekaligus. Tujuannya adalah membuktikan mengapa Docker Compose lebih praktis daripada menjalankan setiap container secara manual menggunakan `docker run`.

Setelah praktik, kamu diharapkan memahami:

- Cara menjalankan beberapa service sebagai satu aplikasi.
- Komunikasi antar-container melalui nama service.
- Penggunaan environment variables dari file `.env`.
- Penggunaan named volume agar data tetap tersimpan.
- Penggunaan `healthcheck` dan `depends_on`.
- Cara mengelola seluruh service dengan satu perintah.

## 2. Skenario Kasus

Bayangkan kamu diminta menyiapkan lingkungan development untuk aplikasi toko online sederhana. Aplikasi tersebut membutuhkan:

| Service | Fungsi | Port dari komputer |
|---|---|---:|
| WordPress | Website toko online | `8080` |
| MySQL | Database website | Tidak perlu dibuka ke host |
| phpMyAdmin | Mengelola database melalui browser | `8081` |

Ketiga service harus dapat berjalan bersama. WordPress harus dapat mengakses MySQL, sedangkan phpMyAdmin juga harus dapat terhubung ke database.

**Masalah yang ingin diselesaikan:** tanpa Compose, kamu harus membuat dan menjalankan setiap container, mengatur network, memasang volume, mengisi environment variables, serta memastikan database siap sebelum aplikasi menggunakannya.

## 3. Persiapan

Pastikan perangkat sudah memiliki:

1. Docker Desktop (Windows/macOS) atau Docker Engine.
2. Docker Compose v2 (`docker compose`).
3. Terminal seperti PowerShell atau terminal VS Code.

Periksa instalasi:

```bash
docker --version
docker compose version
```

Buat folder latihan:

```text
docker-compose-case/
├── compose.yaml
└── .env
```

Buka folder tersebut di VS Code.

## 4. Langkah 1 — Buat File Environment

Buat file bernama `.env`:

```dotenv
MYSQL_DATABASE=toko_db
MYSQL_USER=toko_user
MYSQL_PASSWORD=toko_password_123
MYSQL_ROOT_PASSWORD=root_password_123
```

> Catatan: hapus spasi setelah tanda `=` pada `MYSQL_DATABASE` jika menyalin contoh. Bentuk yang benar adalah `MYSQL_DATABASE=toko_db`.

File `.env` menyimpan konfigurasi yang akan dibaca Compose. Nilainya digunakan untuk mengisi konfigurasi container sehingga tidak perlu menulis semuanya langsung di `compose.yaml`.

Buat juga file `.gitignore`:

```gitignore
.env
```

Jangan mengunggah password asli ke repository publik. Untuk latihan lokal, gunakan password contoh di atas.

## 5. Langkah 2 — Buat File compose.yaml

Buat file `compose.yaml`:

```yaml
services:
  db:
    image: mysql:8.0
    container_name: toko-db
    restart: unless-stopped
    environment:
      MYSQL_DATABASE: ${MYSQL_DATABASE}
      MYSQL_USER: ${MYSQL_USER}
      MYSQL_PASSWORD: ${MYSQL_PASSWORD}
      MYSQL_ROOT_PASSWORD: ${MYSQL_ROOT_PASSWORD}
    volumes:
      - mysql_data:/var/lib/mysql
    networks:
      - toko-network
    healthcheck:
      test: ["CMD", "mysqladmin", "ping", "-h", "localhost", "-uroot", "-p${MYSQL_ROOT_PASSWORD}"]
      interval: 10s
      timeout: 5s
      retries: 5
      start_period: 20s

  wordpress:
    image: wordpress:latest
    container_name: toko-website
    restart: unless-stopped
    ports:
      - "8080:80"
    environment:
      WORDPRESS_DB_HOST: db:3306
      WORDPRESS_DB_NAME: ${MYSQL_DATABASE}
      WORDPRESS_DB_USER: ${MYSQL_USER}
      WORDPRESS_DB_PASSWORD: ${MYSQL_PASSWORD}
    depends_on:
      db:
        condition: service_healthy
    networks:
      - toko-network

  phpmyadmin:
    image: phpmyadmin:latest
    container_name: toko-phpmyadmin
    restart: unless-stopped
    ports:
      - "8081:80"
    environment:
      PMA_HOST: db
      PMA_PORT: 3306
    depends_on:
      db:
        condition: service_healthy
    networks:
      - toko-network

volumes:
  mysql_data:

networks:
  toko-network:
    driver: bridge
```

**Perhatikan bagian penting:**

- `services`: mendefinisikan tiga container yang membentuk aplikasi.
- `db`, `wordpress`, `phpmyadmin`: nama service. Nama ini juga dapat digunakan sebagai hostname di dalam network Compose.
- `ports`: memetakan port komputer ke port container. WordPress dapat dibuka melalui `localhost:8080`.
- `environment`: mengirim konfigurasi ke container.
- `volumes`: menyimpan data MySQL di luar lifecycle container.
- `networks`: menghubungkan ketiga service dalam satu jaringan.
- `healthcheck`: memeriksa apakah MySQL sudah siap menerima koneksi.
- `depends_on`: menahan startup WordPress dan phpMyAdmin sampai health check database berstatus sehat.

**Penting:** `depends_on` biasa hanya mengatur urutan startup. Pada contoh ini, `condition: service_healthy` digunakan agar service yang bergantung menunggu health check database berhasil.

## 6. Langkah 3 — Validasi Konfigurasi

Jalankan dari folder yang berisi `compose.yaml`:

```bash
docker compose config
```

Perintah ini menampilkan konfigurasi final setelah variabel `.env` diproses. Jika ada kesalahan YAML atau konfigurasi, perbaiki sebelum melanjutkan.

## 7. Langkah 4 — Jalankan Semua Service

Jalankan:

```bash
docker compose up -d
```

Apa yang dilakukan Compose?

1. Membaca `compose.yaml` dan `.env`.
2. Mengunduh image yang belum tersedia.
3. Membuat network `toko-network`.
4. Membuat volume `mysql_data`.
5. Membuat dan menjalankan container MySQL.
6. Menunggu health check MySQL menjadi sehat.
7. Menjalankan WordPress dan phpMyAdmin.

Opsi `-d` berarti container berjalan di background.

## 8. Langkah 5 — Periksa Kondisi Container

Lihat status service:

```bash
docker compose ps
```

Lihat log semua service:

```bash
docker compose logs
```

Pantau log secara langsung:

```bash
docker compose logs -f
```

Hentikan tampilan log langsung dengan `Ctrl + C`. Perintah ini tidak menghentikan container.

Periksa khusus database:

```bash
docker compose logs db
```

Pastikan container database berstatus `healthy` dan service lain berjalan.

## 9. Langkah 6 — Uji Aplikasi dari Browser

Buka alamat berikut:

- Website WordPress: http://localhost:8080
- phpMyAdmin: http://localhost:8081

Selesaikan instalasi awal WordPress melalui browser.

Untuk masuk ke phpMyAdmin, gunakan:

| Kolom | Nilai |
|---|---|
| Server | `db` |
| Username | `toko_user` |
| Password | `toko_password_123` |

Nama server menggunakan `db`, bukan `localhost`, karena phpMyAdmin mengakses MySQL melalui network internal Compose. `db` adalah nama service MySQL.

## 10. Langkah 7 — Buktikan Fungsi Volume

Tujuan pengujian ini adalah memastikan data database tidak hilang ketika container dihapus dan dibuat ulang.

1. Selesaikan instalasi WordPress.
2. Buat satu postingan percobaan.
3. Hentikan dan hapus container:

```bash
docker compose down
```

4. Jalankan kembali:

```bash
docker compose up -d
```

5. Buka kembali http://localhost:8080.

Periksa apakah website dan postingan masih ada.

**Hasil yang diharapkan:** data tetap ada karena disimpan pada named volume `mysql_data`, bukan hanya di dalam container.

> Jangan menjalankan `docker compose down -v` pada pengujian ini. Opsi `-v` akan menghapus named volume dan data database.

## 11. Langkah 8 — Uji Kemudahan Pengelolaan

Coba perintah berikut:

| Kebutuhan | Perintah |
|---|---|
| Menjalankan seluruh service | `docker compose up -d` |
| Melihat status service | `docker compose ps` |
| Melihat log | `docker compose logs` |
| Melihat log satu service | `docker compose logs db` |
| Menghentikan dan menghapus container/network | `docker compose down` |
| Menjalankan ulang | `docker compose up -d` |
| Menghapus container, network, dan volume | `docker compose down -v` |

Perhatikan bahwa `docker compose down` secara default tidak menghapus named volume. Data database tetap tersimpan.

## 12. Eksperimen: Bagaimana Jika Tanpa Docker Compose?

Bayangkan kamu harus mengelola tiga container tersebut dengan `docker run`. Kamu perlu melakukan beberapa pekerjaan secara manual:

1. Membuat network dengan `docker network create`.
2. Membuat volume dengan `docker volume create`.
3. Menjalankan MySQL dengan seluruh environment variables dan volume.
4. Memastikan MySQL siap sebelum menjalankan WordPress.
5. Menjalankan WordPress dengan port, kredensial database, dan network yang benar.
6. Menjalankan phpMyAdmin dengan konfigurasi koneksi database.
7. Mengingat nama container dan parameter ketika ingin menghentikan atau menjalankannya kembali.

Dengan Compose, konfigurasi tersebut disimpan dalam satu file dan seluruh aplikasi dapat dikelola menggunakan perintah yang sama.

| Aspek | `docker run` satu per satu | Docker Compose |
|---|---|---|
| Menjalankan banyak container | Perintah terpisah | Satu perintah |
| Network | Dibuat dan diatur manual | Didefinisikan di YAML |
| Volume | Ditambahkan per perintah | Didefinisikan di YAML |
| Environment variables | Ditulis pada perintah atau file | Dikelola melalui YAML dan `.env` |
| Urutan dan kesiapan service | Perlu diatur sendiri | Dapat memakai `depends_on` dan health check |
| Dokumentasi konfigurasi | Tersebar di perintah | Terpusat di `compose.yaml` |
| Menjalankan ulang lingkungan | Mengulang perintah | `docker compose up -d` |

## 13. Tantangan Mandiri

Coba kerjakan tanpa langsung melihat jawaban atau mengubah konfigurasi utama:

1. Ubah port WordPress dari `8080` menjadi `8090`. Bagian mana yang harus diubah?
2. Tambahkan environment variable baru ke service phpMyAdmin. Bagaimana caranya?
3. Matikan container MySQL. Apa yang terjadi pada WordPress?
4. Jalankan `docker compose ps` dan `docker compose logs db`. Apa informasi yang kamu dapatkan?
5. Jalankan `docker compose down`, lalu `docker compose up -d`. Apakah data WordPress masih ada? Mengapa?
6. Apa akibatnya jika `mysql_data` dihapus dengan `docker compose down -v`?

## 14. Kriteria Keberhasilan

Praktik dianggap berhasil jika:

- [ ] `docker compose config` berhasil tanpa error.
- [ ] Ketiga service berhasil berjalan.
- [ ] MySQL mencapai status `healthy`.
- [ ] WordPress dapat dibuka di browser.
- [ ] phpMyAdmin dapat terhubung ke MySQL menggunakan hostname `db`.
- [ ] Data WordPress tetap ada setelah `docker compose down` dan `up -d`.
- [ ] Kamu dapat menjelaskan fungsi `services`, `ports`, `environment`, `volumes`, `networks`, `healthcheck`, dan `depends_on`.

## 15. Kesimpulan

Docker Compose digunakan ketika sebuah aplikasi membutuhkan lebih dari satu container yang harus bekerja bersama. Compose menyatukan konfigurasi service, network, volume, environment variables, dan aturan dependensi dalam satu file.

Pada studi kasus ini, tiga service dapat dijalankan, diperiksa, dihentikan, dan dibuat kembali dengan perintah yang konsisten. Inilah alasan utama Docker Compose membantu proses development: lingkungan aplikasi lebih mudah disiapkan, dipahami, dibagikan, dan dijalankan ulang.

---

## Catatan Troubleshooting

- **Port sudah digunakan:** ubah port sisi kiri pada `ports`, misalnya `"8090:80"`.
- **WordPress belum bisa terhubung ke database:** periksa log dengan `docker compose logs db` dan `docker compose logs wordpress`.
- **Database belum healthy:** periksa password root dan log MySQL. Pada inisialisasi pertama, database mungkin membutuhkan waktu untuk membuat data awal.
- **Mengubah password setelah volume sudah terisi:** environment variables MySQL hanya digunakan saat database pertama kali diinisialisasi. Mengubah `.env` tidak otomatis mengubah akun pada database yang sudah ada.
- **Ingin mengulang database dari awal:** `docker compose down -v` akan menghapus data volume. Gunakan hanya jika memang siap kehilangan seluruh data latihan.
