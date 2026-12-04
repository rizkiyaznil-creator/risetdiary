-- Ubah linkBukti dari teks tunggal menjadi array, dengan MENJAGA data lama:
-- nilai yang sudah ada menjadi array berisi satu elemen; NULL/kosong menjadi array kosong.
ALTER TABLE "LogKegiatan"
  ALTER COLUMN "linkBukti" TYPE TEXT[] USING (
    CASE
      WHEN "linkBukti" IS NULL OR "linkBukti" = '' THEN ARRAY[]::TEXT[]
      ELSE ARRAY["linkBukti"]
    END
  ),
  ALTER COLUMN "linkBukti" SET DEFAULT ARRAY[]::TEXT[];
