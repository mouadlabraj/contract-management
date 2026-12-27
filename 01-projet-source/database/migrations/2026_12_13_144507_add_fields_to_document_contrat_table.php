<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('document_contrat', function (Blueprint $table) {
            $table->string('nom_original');
            $table->string('chemin');
            $table->string('type_mime', 100);
            $table->unsignedBigInteger('taille');
            $table->unsignedInteger('id_contrat');
            $table->unsignedInteger('id_utilisateur');

            $table->foreign('id_contrat')
                ->references('id_contrat')
                ->on('contrat')
                ->cascadeOnDelete();

            $table->foreign('id_utilisateur')
                ->references('id_utilisateur')
                ->on('utilisateur');
        });
    }

    public function down(): void
    {
        Schema::table('document_contrat', function (Blueprint $table) {
            $table->dropForeign(['id_contrat']);
            $table->dropForeign(['id_utilisateur']);

            $table->dropColumn([
                'nom_original',
                'chemin',
                'type_mime',
                'taille',
                'id_contrat',
                'id_utilisateur',
            ]);
        });
    }
};