import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getLog, milestoneProyek } from "@/lib/proyek";
import { ubahLog } from "../../../../actions";
import { FormLog } from "../../form-log";

export default async function HalamanEditLog({
  params,
}: {
  params: Promise<{ id: string; logId: string }>;
}) {
  const { id, logId } = await params;
  const data = await getLog(logId);
  if (!data || data.log.proyekId !== id) notFound();

  // Hanya peneliti utama yang boleh mengedit.
  if (data.keanggotaan.peran !== "PENELITI_UTAMA") redirect(`/proyek/${id}`);

  const milestones = await milestoneProyek(id);
  const { log } = data;
  const awal = {
    tanggal: log.tanggal.toISOString().slice(0, 10),
    judul: log.judul,
    deskripsi: log.deskripsi ?? "",
    linkBukti: log.linkBukti.join("\n"),
    status: log.status,
    milestoneId: log.milestoneId ?? "",
  };

  return (
    <main className="mx-auto w-full max-w-lg flex-1 p-6">
      <Link
        href={`/proyek/${id}`}
        className="text-sm text-zinc-500 hover:underline"
      >
        ← Kembali ke proyek
      </Link>
      <h1 className="mt-2 mb-6 text-2xl font-semibold">Edit log kegiatan</h1>
      <FormLog
        action={ubahLog}
        proyekId={id}
        logId={logId}
        milestones={milestones.map((m) => ({ id: m.id, nama: m.nama }))}
        awal={awal}
      />
    </main>
  );
}
