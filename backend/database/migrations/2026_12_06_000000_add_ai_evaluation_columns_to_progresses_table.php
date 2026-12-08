<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     *
     * Kolom hasil penilaian AI untuk jawaban teks sales (misi bertipe text).
     * Semua nullable agar data lama tetap valid. Pada mode bayangan (shadow),
     * kolom ini diisi AI sementara `status` dan `reviewer_note` tetap berasal
     * dari validator berbasis aturan.
     */
    public function up(): void
    {
        Schema::table('progresses', function (Blueprint $table) {
            // Skor kualitas jawaban 0-100
            $table->unsignedTinyInteger('ai_score')->nullable()->after('reviewer_note');
            // Alasan singkat (satu kalimat) kenapa skornya segitu
            $table->string('ai_reason', 255)->nullable()->after('ai_score');
            // Satu pertanyaan penggali untuk kunjungan berikutnya
            $table->text('ai_next_question')->nullable()->after('ai_reason');
            // Metadata: model, versi rubrik, rincian kriteria, durasi, penanda fallback, dll.
            $table->json('ai_meta')->nullable()->after('ai_next_question');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('progresses', function (Blueprint $table) {
            $table->dropColumn(['ai_score', 'ai_reason', 'ai_next_question', 'ai_meta']);
        });
    }
};
