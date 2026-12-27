<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('action_audit') || Schema::hasTable('historique_action')) {
            return;
        }

        Schema::create('action_audit', function (Blueprint $table) {
            $table->bigIncrements('id_action');
            $table->unsignedBigInteger('id_utilisateur')->nullable();
            $table->string('action', 100);
            $table->string('type_entite', 50)->nullable();
            $table->unsignedBigInteger('id_entite')->nullable();
            $table->text('details')->nullable();
            $table->timestamp('date_action')->useCurrent();

            $table->index(['type_entite', 'id_entite']);
        });
    }

    public function down(): void
    {
        // This table can pre-date Laravel migrations. Preserve audit data when
        // rolling back application code.
    }
};
