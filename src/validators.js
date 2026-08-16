/**
 * Aturan validasi — DIAMBIL DARI FIGMA "Step behavior" (tabel Field/Condition/Error Message)
 * Section 117:781 (Step 1) & tabel 117:2492 (Step 2).
 */
const FREE_EMAIL = /@(gmail|yahoo|hotmail|outlook|icloud|aol|live|mail|ymail)\./i

export const step1 = {
  picName(v) {
    if (!v.trim()) return 'Nama lengkap PIC wajib diisi'
    if (v.trim().length < 3) return 'Nama minimal 3 karakter'
    if (/[0-9]|[^A-Za-z\s.,'-]/.test(v)) return 'Nama tidak boleh mengandung angka atau simbol'
    return ''
  },
  email(v) {
    if (!v.trim()) return 'Email perusahaan wajib diisi'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return 'Format email tidak valid'
    if (FREE_EMAIL.test(v)) return 'Gunakan email perusahaan (bukan Gmail/Yahoo)'
    return ''
  },
  password(v) {
    if (!v) return 'Password wajib diisi'
    if (v.length < 8) return 'Password minimal 8 karakter'
    if (!(/[A-Z]/.test(v) && /[a-z]/.test(v) && /[0-9]/.test(v)))
      return 'Harus mengandung huruf kapital, huruf kecil, dan angka'
    return ''
  },
  passwordConfirm(v, password) {
    if (!v) return 'Konfirmasi password wajib diisi'
    if (v !== password) return 'Konfirmasi password tidak sama'
    return ''
  },
  phone(v) {
    if (!v.trim()) return 'Nomor telepon wajib diisi'
    const digits = v.replace(/[\s-]/g, '')
    if (!/^[0-9]+$/.test(digits)) return 'Format nomor telepon tidak valid'
    if (digits.length < 10) return 'Nomor telepon minimal 10 digit'
    return ''
  },
}

export const step2 = {
  companyName(v) {
    if (!v.trim()) return 'Nama perusahaan wajib diisi'
    return ''
  },
  description(v) {
    if (v.length > 100) return 'Deskripsi maksimal 100 karakter'
    return ''
  },
  industry(v) {
    if (!v) return 'Industri wajib dipilih'
    return ''
  },
  companySize(v) {
    if (!v) return 'Ukuran perusahaan wajib dipilih'
    return ''
  },
  city(v) {
    if (!v) return 'Kota / lokasi kantor wajib dipilih'
    return ''
  },
  website(v) {
    if (v && !/^https?:\/\/[^\s.]+\.[^\s]+$/.test(v))
      return 'Format URL tidak valid (contoh: https://perusahaan.com)'
    return ''
  },
}

/**
 * Kekuatan password — SESUAI "Note for Engineer" (Figma 117:373):
 * Score 0–4 dari 4 kriteria independen via regex.
 * Label & warna dari section "Pasword indicator" (16:483):
 * 1=Lemah(merah) 2=Cukup(kuning) 3=Kuat(hijau) 4=Sangat Kuat(hijau)
 */
export function checkStrength(pw) {
  let score = 0
  if (pw.length >= 8) score++                 // panjang minimal
  if (/[A-Z]/.test(pw)) score++               // ada huruf besar
  if (/[0-9]/.test(pw)) score++               // ada angka
  if (/[^A-Za-z0-9]/.test(pw)) score++        // ada simbol
  return score
}

export const STRENGTH_META = [
  { label: '', color: 'transparent' },
  { label: 'Lemah', color: 'var(--color-feedback-danger)' },
  { label: 'Cukup', color: 'var(--color-feedback-warning)' },
  { label: 'Kuat', color: 'var(--color-feedback-success)' },
  { label: 'Sangat Kuat', color: 'var(--color-feedback-success)' },
]
