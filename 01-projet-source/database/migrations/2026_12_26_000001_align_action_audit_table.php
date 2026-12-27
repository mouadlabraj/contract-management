<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('action_audit')) {
            return;
        }

        if (Schema::hasTable('historique_action')) {
            Schema::rename('historique_action', 'action_audit');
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
        // Keep audit records on rollback. This migration deliberately does not
        // delete or rename the log table backwards.
    }
};
