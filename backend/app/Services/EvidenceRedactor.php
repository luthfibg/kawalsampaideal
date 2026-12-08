<?php

namespace App\Services;

/**
 * Menyamarkan data pribadi pada teks bebas sebelum dikirim ke layanan eksternal (AI).
 *
 * PENTING: ini heuristik "best-effort", bukan jaminan 100%. Nama tanpa gelar
 * (mis. "Budi Santoso mengatakan ...") tidak terdeteksi. Karena itu teks juga
 * dibersihkan dari nilai-nilai yang sudah kita kenal dari database
 * (nama instansi, nama kontak) lewat parameter $knownTerms.
 */
class EvidenceRedactor
{
    /**
     * Kata-kata (huruf kecil) yang menandakan nama orang sudah berakhir,
     * misalnya jabatan atau instansi: "Pak Budi Kepala Bidang ...".
     */
    private const NAME_STOPWORDS = [
        'kepala', 'ketua', 'kabid', 'kabag', 'kasi', 'kasubag', 'kasubbag', 'sekretaris', 'sekda',
        'bendahara', 'direktur', 'dirut', 'manager', 'manajer', 'staf', 'staff', 'camat', 'lurah',
        'bupati', 'walikota', 'wali', 'wakil', 'bagian', 'bidang', 'dinas', 'kantor', 'rumah',
        'puskesmas', 'rsud', 'ukpbj', 'ppk', 'pptk', 'pengelola', 'pengadaan', 'admin', 'operator',
        'humas', 'divisi', 'unit', 'seksi', 'sub', 'kecamatan', 'kelurahan', 'desa', 'pt', 'cv',
        'sarpras', 'it', 'ti', 'teknisi', 'dan', 'yang', 'di', 'dari', 'ke', 'dengan', 'untuk',
    ];

    /**
     * @param  array<string, string|null>  $knownTerms  penanda => teks yang harus disamarkan,
     *                                                  contoh: ['[INSTANSI]' => 'Dinas Kesehatan Kota X']
     * @return array{text: string, counts: array{known: int, email: int, phone: int, name: int}}
     */
    public function redact(string $text, array $knownTerms = []): array
    {
        $counts = ['known' => 0, 'email' => 0, 'phone' => 0, 'name' => 0];

        // 1) Nilai yang kita kenal dari database (paling akurat)
        foreach ($knownTerms as $placeholder => $term) {
            $term = trim((string) $term);
            if (mb_strlen($term) < 3) {
                continue;
            }
            $replaced = preg_replace('/' . preg_quote($term, '/') . '/iu', (string) $placeholder, $text, -1, $n);
            if ($replaced !== null) {
                $text = $replaced;
                $counts['known'] += $n;
            }
        }

        // 2) Email
        $replaced = preg_replace('/[A-Z0-9._%+\-]+@[A-Z0-9.\-]+\.[A-Z]{2,}/iu', '[EMAIL]', $text, -1, $n);
        if ($replaced !== null) {
            $text = $replaced;
            $counts['email'] += $n;
        }

        // 3) Nomor telepon: seluler dulu, lalu telepon rumah/kantor.
        //    Awalan (?<![\d.,]) menghindari salah kena pada nominal seperti "1.000.000.000".
        $phonePatterns = [
            '/(?<![\d.,])(?:\+62|62|0)[ \-]?8\d{1,3}(?:[ .\-]?\d{2,5}){2,3}(?!\d)/u',
            '/(?<![\d.,])\(?0\d{2,3}\)?[ .\-]?\d{3,4}[ .\-]?\d{3,4}(?!\d)/u',
        ];
        foreach ($phonePatterns as $pattern) {
            $replaced = preg_replace($pattern, '[TELEPON]', $text, -1, $n);
            if ($replaced !== null) {
                $text = $replaced;
                $counts['phone'] += $n;
            }
        }

        // 4) Nama orang yang didahului gelar/sapaan: "Pak Budi Santoso" -> "Pak [NAMA]"
        $namePattern = '/\b(Pak|Bapak|Bu|Ibu|Mas|Mbak|Sdr|Sdri|Saudara|Saudari|Dr|drg|dr|Ir|Prof|Haji|Hj)(\.?)[ \t]+(\p{Lu}[\p{L}\'’\-]*(?:[ \t]+\p{Lu}[\p{L}\'’\-]*){0,2})/u';
        $replaced = preg_replace_callback($namePattern, function (array $m) use (&$counts) {
            $nameWords = [];
            $rest = [];
            $stopped = false;

            foreach (preg_split('/[ \t]+/u', $m[3]) as $word) {
                if (! $stopped && in_array(mb_strtolower($word), self::NAME_STOPWORDS, true)) {
                    $stopped = true;
                }
                if ($stopped) {
                    $rest[] = $word;
                } else {
                    $nameWords[] = $word;
                }
            }

            // Kata pertama sudah jabatan/instansi (mis. "Pak Kepala Dinas"): bukan nama orang.
            if ($nameWords === []) {
                return $m[0];
            }

            $counts['name']++;

            return $m[1] . $m[2] . ' [NAMA]' . ($rest !== [] ? ' ' . implode(' ', $rest) : '');
        }, $text);
        if ($replaced !== null) {
            $text = $replaced;
        }

        return ['text' => $text, 'counts' => $counts];
    }
}
