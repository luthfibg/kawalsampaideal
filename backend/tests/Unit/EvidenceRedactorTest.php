<?php

namespace Tests\Unit;

use App\Services\EvidenceRedactor;
use PHPUnit\Framework\TestCase;

class EvidenceRedactorTest extends TestCase
{
    private function redact(string $text, array $known = []): array
    {
        return (new EvidenceRedactor())->redact($text, $known);
    }

    public function test_phone_numbers_are_masked(): void
    {
        $result = $this->redact('Hubungi 0812-3456-7890 atau +62 813 4567 8901, kantor (022) 123 4567.');

        $this->assertSame('Hubungi [TELEPON] atau [TELEPON], kantor [TELEPON].', $result['text']);
        $this->assertSame(3, $result['counts']['phone']);
    }

    public function test_plain_and_dotted_mobile_numbers_are_masked(): void
    {
        $result = $this->redact('Telp 08123456789 dan 0812.3456.7890');

        $this->assertSame('Telp [TELEPON] dan [TELEPON]', $result['text']);
    }

    public function test_amounts_dates_and_serial_numbers_are_left_alone(): void
    {
        $text = 'Harga nego Rp 15.000.000 per unit, nilai Rp 1.000.000.000, 62.800.000.000 total, '
            . 'jadwal 6-2-2026 / 06-02-2026 / 2026-02-06, SN XBMS0009C11.';

        $result = $this->redact($text);

        $this->assertSame($text, $result['text']);
        $this->assertSame(0, $result['counts']['phone']);
    }

    public function test_emails_are_masked(): void
    {
        $result = $this->redact('kirim ke budi.santoso@dinkes.go.id ya');

        $this->assertSame('kirim ke [EMAIL] ya', $result['text']);
        $this->assertSame(1, $result['counts']['email']);
    }

    public function test_names_after_titles_are_masked_but_job_titles_are_kept(): void
    {
        $result = $this->redact('Bertemu Pak Budi Santoso Kepala Bidang Sarpras dan Ibu Ani. Pak Kepala Dinas setuju. Bu Siti Aminah, ok');

        $this->assertSame(
            'Bertemu Pak [NAMA] Kepala Bidang Sarpras dan Ibu [NAMA]. Pak Kepala Dinas setuju. Bu [NAMA], ok',
            $result['text']
        );
        $this->assertSame(3, $result['counts']['name']);
    }

    public function test_known_terms_are_masked_case_insensitively(): void
    {
        $result = $this->redact(
            'Kunjungan ke Dinas Kesehatan Kota Bandung bertemu Budi',
            ['[INSTANSI]' => 'dinas kesehatan kota bandung', '[KONTAK]' => 'Budi']
        );

        $this->assertSame('Kunjungan ke [INSTANSI] bertemu [KONTAK]', $result['text']);
        $this->assertSame(2, $result['counts']['known']);
    }

    public function test_short_or_empty_known_terms_are_ignored(): void
    {
        $result = $this->redact('Ke PT di sana', ['[INSTANSI]' => 'PT', '[KONTAK]' => null]);

        $this->assertSame('Ke PT di sana', $result['text']);
    }
}
