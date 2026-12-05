import { forwardRef } from 'react';
import {
  formatNilai,
  formatRataRata,
  formatTanggal,
  namaKelas,
  predikat,
} from '../utils/format';

function BiodataRow({ label, value, wide = false }) {
  return (
    <div className={`flex gap-1.5 ${wide ? 'col-span-2' : ''}`}>
      <span className="w-[84px] shrink-0 text-ink-800">{label}</span>
      <span className="shrink-0">:</span>
      <span className="font-semibold text-ink-950">{value || '-'}</span>
    </div>
  );
}

const TranskripPrint = forwardRef(function TranskripPrint(
  { siswa, nilai = [], semester, tahunAjaran, rataRata },
  ref
) {
  const hariIni = new Date().toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <div
      ref={ref}
      className="print-document mx-auto w-[794px] max-w-full bg-white px-9 py-8 font-serif text-[11px] leading-relaxed text-ink-950"
      style={{ WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact' }}
    >
      {/* KOP SURAT */}
      <div className="flex items-center gap-4 border-b-[3px] border-double border-ink-950 pb-3">
        <img
          src="/logo-assaabiq.jpg"
          alt="Logo SMK AS-SAABIQ"
          className="h-[92px] w-[76px] shrink-0 object-contain"
        />
        <div className="flex-1 text-center">
          <p className="text-[9px] font-bold uppercase tracking-[0.22em] text-ink-800">
            Sekolah Menengah Kejuruan
          </p>
          <h1 className="mt-0.5 text-[20px] font-extrabold uppercase leading-tight tracking-wide text-ink-950">
            SMK AS-SAABIQ SINGAPARNA
          </h1>
          <p className="mt-1 text-[9.5px] leading-snug text-ink-800">
            Jl. Raya Timur Borolong No. 175, Singaparna, Kabupaten Tasikmalaya, Jawa Barat
          </p>
          <p className="text-[9.5px] text-ink-800">
            Kompetensi Keahlian: PPLG, TJKT, MPLB, AKL, TO
          </p>
        </div>
        <div className="w-[76px] shrink-0" />
      </div>

      {/* JUDUL */}
      <div className="mt-5 text-center">
        <h2 className="text-[14px] font-extrabold uppercase underline decoration-2 underline-offset-4">
          Transkrip Nilai Akademik
        </h2>
        <p className="mt-1.5 text-[10.5px] font-semibold text-ink-800">
          Semester {semester || '-'} &mdash; Tahun Ajaran {tahunAjaran || '-'}
        </p>
      </div>

      {/* BIODATA */}
      <div className="mt-4 grid grid-cols-2 gap-x-8 gap-y-1 text-[10.5px]">
        <BiodataRow label="Nama Siswa" value={siswa?.nama_siswa} />
        <BiodataRow label="Kelas" value={namaKelas(siswa)} />
        <BiodataRow label="NIS" value={siswa?.NIS} />
        <BiodataRow label="NISN" value={siswa?.NISN} />
        <BiodataRow
          label="Tempat/Tgl"
          value={`${siswa?.tempat_lahir || '-'}, ${formatTanggal(siswa?.tanggal_lahir)}`}
          wide
        />
        <BiodataRow
          label="Orang Tua"
          value={siswa?.nama_orang_tua || '-'}
          wide
        />
        <BiodataRow
          label="Wali Kelas"
          value={siswa?.nama_wali_kelas || '-'}
          wide
        />
        <BiodataRow label="Alamat" value={siswa?.alamat || '-'} wide />
      </div>

      {/* TABEL NILAI */}
      <table className="mt-5 w-full border-collapse text-[10.5px]">
        <thead>
          <tr className="bg-[#FDE047] text-ink-950">
            <th className="w-8 border border-ink-950 px-1 py-1.5 text-center font-bold">No</th>
            <th className="w-16 border border-ink-950 px-1 py-1.5 text-center font-bold">Kode</th>
            <th className="border border-ink-950 px-2 py-1.5 text-left font-bold">Mata Pelajaran</th>
            <th className="w-12 border border-ink-950 px-1 py-1.5 text-center font-bold">Tugas</th>
            <th className="w-12 border border-ink-950 px-1 py-1.5 text-center font-bold">UTS</th>
            <th className="w-12 border border-ink-950 px-1 py-1.5 text-center font-bold">UAS</th>
            <th className="w-14 border border-ink-950 px-1 py-1.5 text-center font-bold">Akhir</th>
            <th className="w-14 border border-ink-950 px-1 py-1.5 text-center font-bold">Predikat</th>
          </tr>
        </thead>
        <tbody>
          {nilai.length === 0 ? (
            <tr>
              <td
                colSpan={8}
                className="border border-ink-950 px-2 py-5 text-center italic text-ink-600"
              >
                Belum ada data nilai untuk periode ini.
              </td>
            </tr>
          ) : (
            nilai.map((item, index) => (
              <tr key={item.id_nilai || `${item.kode_mapel}-${index}`}>
                <td className="border border-ink-950 px-1 py-1.5 text-center">{index + 1}</td>
                <td className="border border-ink-950 px-1 py-1.5 text-center font-mono text-[9.5px]">
                  {item.kode_mapel}
                </td>
                <td className="border border-ink-950 px-2 py-1.5">{item.nama_mapel}</td>
                <td className="border border-ink-950 px-1 py-1.5 text-center">
                  {formatNilai(item.nilai_tugas)}
                </td>
                <td className="border border-ink-950 px-1 py-1.5 text-center">
                  {formatNilai(item.nilai_uts)}
                </td>
                <td className="border border-ink-950 px-1 py-1.5 text-center">
                  {formatNilai(item.nilai_uas)}
                </td>
                <td className="border border-ink-950 px-1 py-1.5 text-center font-bold">
                  {formatNilai(item.nilai_akhir)}
                </td>
                <td className="border border-ink-950 px-1 py-1.5 text-center font-bold">
                  {item.predikat || predikat(item.nilai_akhir).huruf}
                </td>
              </tr>
            ))
          )}
        </tbody>
        <tfoot>
          <tr className="bg-[#FEF9C3]">
            <td colSpan={6} className="border border-ink-950 px-2 py-1.5 text-right font-bold">
              Rata-rata Nilai
            </td>
            <td className="border border-ink-950 px-1 py-1.5 text-center font-extrabold">
              {formatRataRata(rataRata)}
            </td>
            <td className="border border-ink-950 px-1 py-1.5 text-center font-extrabold">
              {predikat(rataRata).huruf}
            </td>
          </tr>
        </tfoot>
      </table>

      <p className="mt-2 text-[9px] italic text-ink-600">
        Keterangan: Nilai Akhir = 30% Tugas + 30% UTS + 40% UAS. Predikat: A &ge; 85, B &ge; 75,
        C &ge; 65, D &lt; 65.
      </p>

      {/* TANDA TANGAN */}
      <div className="mt-8 flex items-start justify-between gap-10 text-[10.5px]">
        <div className="w-[220px] text-center">
          <p>Mengetahui,</p>
          <p className="font-semibold">Wali Kelas {namaKelas(siswa)}</p>
          <div className="h-[64px]" />
          <p className="font-bold underline">{siswa?.nama_wali_kelas || '...........................'}</p>
          <p className="text-[9.5px] text-ink-700">
            NUPTK: {siswa?.nuptk_wali_kelas || '.......................'}
          </p>
        </div>
        <div className="w-[250px] text-center">
          <p>Singaparna, {hariIni}</p>
          <p className="font-semibold">Kepala SMK AS-SAABIQ Singaparna</p>
          <div className="h-[64px]" />
          <p className="font-bold underline">( ......................................... )</p>
          <p className="text-[9.5px] text-ink-700">NIP: ................................</p>
        </div>
      </div>

      <p className="mt-6 border-t border-ink-300 pt-2 text-center text-[8.5px] italic text-ink-500">
        Dokumen ini dicetak melalui Sistem Informasi Akademik (SIAKAD) SMK AS-SAABIQ Singaparna
        pada {hariIni}.
      </p>
    </div>
  );
});

export default TranskripPrint;
