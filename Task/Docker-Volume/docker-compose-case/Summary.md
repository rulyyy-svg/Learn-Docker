# Pengujian Docker Compose: Persistensi Data dengan Volume

## Maksud Pengujian

Pengujian ini bertujuan membuktikan bahwa **Docker Volume dapat mempertahankan data aplikasi meskipun container dihapus dan dibuat kembali**.

Dalam studi kasus ini, WordPress digunakan sebagai aplikasi dan MySQL sebagai database. Sebuah postingan dibuat melalui WordPress, kemudian container dihentikan dan dihapus menggunakan `docker compose down`. Setelah itu, container dijalankan kembali menggunakan `docker compose up -d`.

Pengujian ini ingin membuktikan dua hal:

1. Apakah data postingan tetap tersedia setelah container dihapus dan dibuat kembali?
2. Apa perbedaannya jika container dihapus bersama volumenya menggunakan `docker compose down -v`?

## Hasil yang Diharapkan

- Setelah `docker compose down`, container dihapus, tetapi named volume tetap tersimpan. Ketika aplikasi dijalankan kembali, postingan sebelumnya masih tersedia.
- Setelah `docker compose down -v`, named volume ikut dihapus. Ketika database dibuat kembali, data sebelumnya tidak tersedia.

## Kesimpulan

Pengujian ini menunjukkan perbedaan antara **container** dan **volume**. Container digunakan untuk menjalankan aplikasi, sedangkan volume menyimpan data secara persisten di luar lifecycle container.

Docker Volume diperlukan agar data penting, seperti data database, tidak hilang ketika container dihentikan, dihapus, atau dibuat ulang. Docker Compose memudahkan pengelolaan container dan volume tersebut dalam satu konfigurasi aplikasi.
