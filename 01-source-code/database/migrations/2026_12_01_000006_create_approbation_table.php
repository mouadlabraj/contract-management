<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('approbation')) {
            return;
        }

        Schema::create('approbation', function (Blueprint $table) {
            $table->increments('id_approbation');
            $table->enum('decision', ['APPROUVEE', 'REFUSEE']);
            $table->text('commentaire')->nullable();
            $table->dateTime('date_decision')->useCurrent();
            $table->unsignedInteger('id_contrat');
            $table->unsignedInteger('id_utilisateur');

            $table->foreign('id_contrat')->references('id_contrat')->on('contrat')
                ->cascadeOnDelete()->cascadeOnUpdate();
            $table->foreign('id_utilisateur')->references('id_utilisateur')->on('utilisateur')->cascadeOnUpdate();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('approbation');
    }
};
