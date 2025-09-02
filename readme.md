# Cara Install & Jalankan Extension Kodesen1 di VS Code

## 1. Install Dependencies
Jalankan perintah berikut di terminal:
```sh
npm install
```

## 2. Compile TypeScript
Jalankan perintah berikut untuk meng-compile TypeScript ke JavaScript:
```sh
npm run build
```

## 3. Jalankan Extension di VS Code
- Buka folder project di VS Code.
- Tekan `F5` atau klik "Run Extension" di sidebar Run & Debug.
- VS Code akan membuka jendela baru (Extension Development Host) dengan extension aktif.

## 4. Cara Menggunakan Extension
- Buka file kode yang ingin dianalisis.
- Klik status bar "🛡️ Kodesen" di kiri bawah, atau
- Tekan `Cmd+Shift+P` (Mac) / `Ctrl+Shift+P` (Windows/Linux), lalu pilih command:
  ```
  Kodesen1: Analyze Code
  ```
- Hasil analisis akan muncul di Output Panel dan sebagai diagnostic/hint di editor.

## 5. Packaging & Install Manual (Opsional)
Jika ingin menginstall extension secara manual:
- Pastikan sudah compile dan ada folder `out/`.
- Install `vsce` jika belum:
  ```sh
  npm install -g vsce
  ```
- Buat file `.vsix`:
  ```sh
  vsce package
  ```
- Install extension ke VS Code:
  ```sh
  code --install-extension namafile.vsix
  ```

## Troubleshooting
Jika ada error saat compile atau menjalankan extension, cek pesan error di terminal atau Output Panel VS Code. Jika butuh bantuan, bisa konsultasi lebih lanjut.
