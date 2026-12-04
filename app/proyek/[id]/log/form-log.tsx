"use client";

import { useActionState } from "react";
import { STATUS } from "@/lib/constants";

type FormState = { error?: string } | undefined;

export type AwalLog = {
  tanggal: string; // yyyy-mm-dd
  judul: string;
  deskripsi: string;
  linkBukti: string; // beberapa link, satu per baris
  status: string;
  milestoneId: string;
};

const kelasInput =
  "rounded-md border border-black/15 bg-transparent px-3 py-2 outline-none focus:border-blue-500 dark:border-white/20";

// Dipakai untuk membuat maupun mengedit log (action dikirim lewat prop).
export function FormLog({
  action,
  proyekId,
  logId,
  milestones,
  awal,
}: {
  action: (state: FormState, formData: FormData) => Promise<FormState>;
  proyekId: string;
  logId?: string;
  milestones: { id: string; nama: string }[];
  awal?: AwalLog;
}) {
  const [state, formAction, pending] = useActionState(action, undefined);
  const hariIni = new Date().toISOString().slice(0, 10);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <input type="hidden" name="proyekId" value={proyekId} />
      {logId && <input type="hidden" name="logId" value={logId} />}

      <label className="flex flex-col gap-1 text-sm">
        Tanggal
        <input
          name="tanggal"
          type="date"
          defaultValue={awal?.tanggal ?? hariIni}
          required
          className={kelasInput}
        />
      </label>

      <label className="flex flex-col gap-1 text-sm">
        Judul kegiatan
        <input
          name="judul"
          type="text"
          required
          defaultValue={awal?.judul}
          className={kelasInput}
        />
      </label>

      <label className="flex flex-col gap-1 text-sm">
        Deskripsi (opsional)
        <textarea
          name="deskripsi"
          rows={3}
          defaultValue={awal?.deskripsi}
          className={kelasInput}
        />
      </label>

      <label className="flex flex-col gap-1 text-sm">
        Link bukti (opsional, satu link per baris)
        <textarea
          name="linkBukti"
          rows={3}
          defaultValue={awal?.linkBukti}
          placeholder={"https://drive.google.com/...\nhttps://..."}
          className={kelasInput}
        />
      </label>

      {milestones.length > 0 && (
        <label className="flex flex-col gap-1 text-sm">
          Kaitkan ke milestone (opsional)
          <select
            name="milestoneId"
            defaultValue={awal?.milestoneId ?? ""}
            className={kelasInput}
          >
            <option value="">(tidak terkait)</option>
            {milestones.map((m) => (
              <option key={m.id} value={m.id}>
                {m.nama}
              </option>
            ))}
          </select>
        </label>
      )}

      <label className="flex flex-col gap-1 text-sm">
        Status
        <select
          name="status"
          defaultValue={awal?.status ?? "BERJALAN"}
          className={kelasInput}
        >
          {Object.entries(STATUS).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </select>
      </label>

      {state?.error && (
        <p className="text-sm text-red-600 dark:text-red-400">{state.error}</p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="rounded-md bg-foreground px-4 py-2 font-medium text-background transition-opacity hover:opacity-90 disabled:opacity-50"
      >
        {pending ? "Menyimpan…" : logId ? "Simpan perubahan" : "Simpan log"}
      </button>
    </form>
  );
}
