<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('tache')) {
            return;
        }

        Schema::create('tache', function (Blueprint $table): void {
            $table->increments('id_tache');
            $table->unsignedInteger('id_entreprise');
            $table->unsignedInteger('id_createur');
            $table->unsignedInteger('id_assigne')->nullable();
            $table->unsignedInteger('id_contrat')->nullable();
            $table->string('titre', 160);
            $table->text('description')->nullable();
            $table->date('date_echeance');
            $table->string('priorite', 10)->default('MOYENNE');
            $table->string('statut', 20)->default('A_FAIRE');
            $table->timestamps();
            $table->index(['id_entreprise', 'date_echeance', 'statut']);
            $table->foreign('id_entreprise')->references('id_entreprise')->on('entreprise')->cascadeOnDelete()->cascadeOnUpdate();
            $table->foreign('id_createur')->references('id_utilisateur')->on('utilisateur')->cascadeOnDelete()->cascadeOnUpdate();
            $table->foreign('id_assigne')->references('id_utilisateur')->on('utilisateur')->nullOnDelete()->cascadeOnUpdate();
            $table->foreign('id_contrat')->references('id_contrat')->on('contrat')->nullOnDelete()->cascadeOnUpdate();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('tache');
    }
};
