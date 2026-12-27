<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('contrat')) {
            return;
        }

        Schema::create('contrat', function (Blueprint $table) {
            $table->increments('id_contrat');
            $table->string('reference', 50)->unique();
            $table->string('titre', 200);
            $table->text('description')->nullable();
            $table->date('date_debut');
            $table->date('date_fin');
            $table->decimal('montant', 12, 2)->default(0);
            $table->enum('statut', ['BROUILLON', 'EN_ATTENTE', 'ACCEPTE', 'REFUSE', 'ACTIF', 'EXPIRE', 'ARCHIVE'])
                ->default('BROUILLON');
            $table->dateTime('date_creation')->useCurrent();
            $table->unsignedInteger('id_utilisateur');
            $table->unsignedInteger('id_type');
            $table->unsignedInteger('id_entreprise');

            $table->index(['statut', 'date_fin']);

            $table->foreign('id_utilisateur')->references('id_utilisateur')->on('utilisateur')->cascadeOnUpdate();
            $table->foreign('id_type')->references('id_type')->on('type_contrat')->cascadeOnUpdate();
            $table->foreign('id_entreprise')->references('id_entreprise')->on('entreprise')->cascadeOnUpdate();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('contrat');
    }
};
