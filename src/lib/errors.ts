export function getErrorMessage(error: unknown, fallback = 'Terjadi kesalahan. Coba lagi ya.'): string {
  const message =
    error instanceof Error
      ? error.message
      : typeof error === 'string'
        ? error
        : error && typeof error === 'object' && 'message' in error
          ? String((error as { message?: unknown }).message ?? '')
          : '';

  if (!message) return fallback;

  if (/invalid login credentials/i.test(message)) return 'Email atau password salah.';
  if (/email not confirmed/i.test(message)) return 'Email belum diverifikasi. Cek kotak masuk kamu dulu.';
  if (/user already registered|already been registered/i.test(message)) {
    return 'Email ini sudah terdaftar. Silakan masuk.';
  }
  if (/password should be at least/i.test(message)) return 'Password minimal 6 karakter.';
  if (/rate limit|too many requests/i.test(message)) return 'Terlalu banyak percobaan. Coba lagi beberapa saat.';
  if (/network request failed|failed to fetch|fetch failed|networkerror/i.test(message)) {
    return 'Tidak bisa terhubung ke server. Periksa koneksi internet kamu.';
  }
  if (/row-level security|permission denied/i.test(message)) {
    return 'Kamu tidak punya akses untuk tindakan ini.';
  }
  if (/jwt expired|invalid jwt/i.test(message)) return 'Sesi kamu berakhir. Silakan masuk lagi.';
  if (/duplicate key value/i.test(message)) return 'Data ini sudah ada.';

  return message;
}
