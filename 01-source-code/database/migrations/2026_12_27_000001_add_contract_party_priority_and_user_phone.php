<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasColumn('utilisateur', 'telephone')) {
            Schema::table('utilisateur', function (Blueprint $table): void {
                $table->string('telephone', 30)->nullable();
            });
        }

        Schema::table('contrat', function (Blueprint $table): void {
            if (! Schema::hasColumn('contrat', 'type_partie')) {
                $table->string('type_partie', 20)->default('CLIENT');
            }
            if (! Schema::hasColumn('contrat', 'partie_nom')) {
                $table->string('partie_nom', 150)->nullable();
            }
            if (! Schema::hasColumn('contrat', 'partie_email')) {
                $table->string('partie_email', 254)->nullable();
            }
            if (! Schema::hasColumn('contrat', 'partie_telephone')) {
                $table->string('partie_telephone', 30)->nullable();
            }
            if (! Schema::hasColumn('contrat', 'priorite')) {
                $table->string('priorite', 10)->default('MOYENNE');
            }
            if (! Schema::hasColumn('contrat', 'id_client')) {
                $table->unsignedInteger('id_client')->nullable()->index();
                $table->foreign('id_client')->references('id_utilisateur')->on('utilisateur')->nullOnDelete()->cascadeOnUpdate();
            }
        });

        // Keep older drafts editable while adding the required counterparty name.
        DB::table('contrat')->whereNull('partie_nom')->update(['partie_nom' => DB::raw('titre')]);
    }

    public function down(): void
    {
        Schema::table('contrat', function (Blueprint $table): void {
            if (Schema::hasColumn('contrat', 'id_client')) {
                $table->dropForeign(['id_client']);
                $table->dropColumn('id_client');
            }
            foreach (['type_partie', 'partie_nom', 'partie_email', 'partie_telephone', 'priorite'] as $column) {
                if (Schema::hasColumn('contrat', $column)) {
                    $table->dropColumn($column);
                }
            }
        });

        if (Schema::hasColumn('utilisateur', 'telephone')) {
            Schema::table('utilisateur', fn (Blueprint $table) => $table->dropColumn('telephone'));
        }
    }
};
