<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasColumn('contrat', 'id_createur')) {
            Schema::table('contrat', function (Blueprint $table) {
                $table->unsignedInteger('id_createur')->nullable()->index();
                $table->foreign('id_createur')
                    ->references('id_utilisateur')
                    ->on('utilisateur')
                    ->restrictOnDelete();
            });
        }

        DB::table('contrat')
            ->whereNull('id_createur')
            ->update(['id_createur' => DB::raw('id_utilisateur')]);
    }

    public function down(): void
    {
        // The core MPD may already define this field. Keep creator history on rollback.
    }
};
