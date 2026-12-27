<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('notification_contrat')) {
            return;
        }

        Schema::create('notification_contrat', function (Blueprint $table) {
            $table->increments('id_notification');
            $table->string('type', 50);          // CONTRAT_SOUMIS, CONTRAT_DECISION
            $table->string('message');
            $table->boolean('lu')->default(false);
            $table->unsignedInteger('id_contrat');
            $table->unsignedInteger('id_utilisateur'); // destinataire
            $table->timestamps();

            $table->foreign('id_contrat')->references('id_contrat')->on('contrat')->cascadeOnDelete();
            $table->foreign('id_utilisateur')->references('id_utilisateur')->on('utilisateur')->cascadeOnDelete();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('notification_contrat');
    }
};
