<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasColumn('utilisateur', 'peut_creer_contrat')) {
            Schema::table('utilisateur', function (Blueprint $table) {
                $table->boolean('peut_creer_contrat')->default(false);
            });
        }
    }

    public function down(): void
    {
        // The core MPD may already define this field. Keep it on rollback.
    }
};
