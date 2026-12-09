import type { Profile } from '@/types';

type AuthorProfile = Pick<Profile, 'full_name'> | null | undefined;

/**
 * Nama pembuat sebuah catatan.
 * Pengguna yang sedang login ditampilkan sebagai "Kamu" agar mudah dibedakan
 * dari anggota dompet lain. Mengembalikan null bila catatan tidak menyimpan
 * pembuat (mis. akunnya sudah dihapus).
 */
export function authorDisplayName(
  author: AuthorProfile,
  createdBy: string | null | undefined,
  currentUserId: string | null | undefined
): string | null {
  if (currentUserId && createdBy && createdBy === currentUserId) return 'Kamu';

  const name = author?.full_name?.trim();
  if (name) return name;

  return createdBy ? 'anggota' : null;
}

/** Label pembuat untuk baris ringkas, mis. "oleh Budi" atau "Kamu". */
export function authorRowLabel(
  author: AuthorProfile,
  createdBy: string | null | undefined,
  currentUserId: string | null | undefined
): string | null {
  const name = authorDisplayName(author, createdBy, currentUserId);
  if (!name) return null;
  return name === 'Kamu' ? 'Kamu' : `oleh ${name}`;
}
