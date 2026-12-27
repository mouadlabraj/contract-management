<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('utilisateur')) {
            return;
        }

        Schema::create('utilisateur', function (Blueprint $table) {
            $table->increments('id_utilisateur');
            $table->string('nom', 100);
            $table->string('prenom', 100);
            $table->string('email', 254)->unique();
            $table->string('mot_de_passe_hash'); // hash uniquement, jamais en clair
            $table->char('langue', 2)->default('fr');
            $table->boolean('actif')->default(true);
            $table->dateTime('date_creation')->useCurrent();
            $table->unsignedInteger('id_role');
            $table->unsignedInteger('id_entreprise');

            $table->foreign('id_role')->references('id_role')->on('role')->cascadeOnUpdate();
            $table->foreign('id_entreprise')->references('id_entreprise')->on('entreprise')->cascadeOnUpdate();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('utilisateur');
    }
};
