"use client";

import { useActionState } from "react";
import { tambahDokumen } from "../../../actions";
import { JENIS_DOKUMEN } from "@/lib/constants";

const kelasInput =
  "rounded-md border border-black/15 bg-transparent px-3 py-2 outline-none focus:border-blue-500 dark:border-white/20";

export function FormDokumen({ proyekId }: { proyekId: string }) {
  const [state, action, pending] = useActionState(tambahDokumen, undefined);

  return (
    <form action={action} className="flex flex-col gap-4">
      <input type="hidden" name="proyekId" value={proyekId} />

      <label className="flex flex-col gap-1 text-sm">
        Nama dokumen
        <input
          name="nama"
          type="text"
          required
          placeholder="mis. Proposal, Perbaikan Bab 3"
          className={kelasInput}
        />
      </label>

      <label className="flex flex-col gap-1 text-sm">
        Jenis
        <select name="jenis" defaultValue="PROPOSAL" className={kelasInput}>
          {Object.entries(JENIS_DOKUMEN).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </select>
      </label>

      <label className="flex flex-col gap-1 text-sm">
        Link (cloud)
        <input
          name="link"
          type="url"
          required
          placeholder="https://drive.google.com/..."
          className={kelasInput}
        />
      </label>

      {state?.error && (
        <p className="text-sm text-red-600 dark:text-red-400">{state.error}</p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="rounded-md bg-foreground px-4 py-2 font-medium text-background transition-opacity hover:opacity-90 disabled:opacity-50"
      >
        {pending ? "Menyimpan…" : "Simpan dokumen"}
      </button>
    </form>
  );
}
