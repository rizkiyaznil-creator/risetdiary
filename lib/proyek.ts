// Helper baca data proyek (dipanggil dari Server Component). Bukan "use server"
// karena ini bukan action mutasi — hanya pengambilan data.
import { cache } from "react";
import { prisma } from "@/lib/prisma";
import { ambilSesi } from "@/lib/session";

// Daftar proyek yang saya ikuti (kecuali yang ditolak), dengan peran & status saya.
export const proyekSaya = cache(async () => {
  const sesi = await ambilSesi();
  if (!sesi?.userId) return [];
  return prisma.keanggotaanProyek.findMany({
    where: { userId: sesi.userId, status: { not: "DITOLAK" } },
    include: { proyek: true },
    orderBy: { proyek: { createdAt: "desc" } },
  });
});

// Ambil satu proyek BILA saya tercatat sebagai anggota (status apa pun).
// Mengembalikan { proyek, keanggotaan } milik saya, atau null bila bukan anggota.
export const getProyek = cache(async (proyekId: string) => {
  const sesi = await ambilSesi();
  if (!sesi?.userId) return null;
  // Dua query dijalankan paralel untuk mengurangi latensi.
  const [keanggotaan, proyek] = await Promise.all([
    prisma.keanggotaanProyek.findUnique({
      where: { userId_proyekId: { userId: sesi.userId, proyekId } },
    }),
    prisma.proyek.findUnique({ where: { id: proyekId } }),
  ]);
  if (!keanggotaan || !proyek) return null;
  return { proyek, keanggotaan };
});

// Semua anggota sebuah proyek (untuk halaman peneliti utama).
export const anggotaProyek = cache(async (proyekId: string) => {
  return prisma.keanggotaanProyek.findMany({
    where: { proyekId },
    include: { user: { select: { id: true, nama: true, email: true } } },
    orderBy: { id: "asc" },
  });
});

// Daftar log kegiatan sebuah proyek (terbaru di atas), beserta nama penulis.
export const logProyek = cache(async (proyekId: string) => {
  return prisma.logKegiatan.findMany({
    where: { proyekId },
    include: {
      penulis: { select: { id: true, nama: true } },
      milestone: { select: { id: true, nama: true } },
      komentar: {
        include: { penulis: { select: { nama: true } } },
        orderBy: { createdAt: "asc" },
      },
    },
    orderBy: [{ tanggal: "desc" }, { createdAt: "desc" }],
  });
});

// Satu log untuk halaman edit — hanya bila user anggota terverifikasi proyeknya.
export const getLog = cache(async (logId: string) => {
  const sesi = await ambilSesi();
  if (!sesi?.userId) return null;
  const log = await prisma.logKegiatan.findUnique({ where: { id: logId } });
  if (!log) return null;
  const keanggotaan = await prisma.keanggotaanProyek.findUnique({
    where: { userId_proyekId: { userId: sesi.userId, proyekId: log.proyekId } },
  });
  if (!keanggotaan || keanggotaan.status !== "TERVERIFIKASI") return null;
  return { log, keanggotaan };
});

// Daftar milestone sebuah proyek beserta jumlah log yang terkait.
export const milestoneProyek = cache(async (proyekId: string) => {
  return prisma.milestone.findMany({
    where: { proyekId },
    include: { _count: { select: { logKegiatan: true } } },
    orderBy: [{ tenggat: "asc" }, { createdAt: "asc" }],
  });
});

// Daftar pengeluaran sebuah proyek (terbaru di atas).
export const pengeluaranProyek = cache(async (proyekId: string) => {
  return prisma.pengeluaran.findMany({
    where: { proyekId },
    orderBy: [{ tanggal: "desc" }, { createdAt: "desc" }],
  });
});

// Dokumen penting proyek (proposal, perbaikan, dll) — link cloud.
export const dokumenProyek = cache(async (proyekId: string) => {
  return prisma.dokumen.findMany({
    where: { proyekId },
    orderBy: [{ createdAt: "desc" }],
  });
});
