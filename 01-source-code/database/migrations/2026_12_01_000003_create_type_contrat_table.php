<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('type_contrat')) {
            return;
        }

        Schema::create('type_contrat', function (Blueprint $table) {
            $table->increments('id_type');
            $table->string('nom_type', 100)->unique();
            $table->text('description')->nullable();
            $table->boolean('actif')->default(true);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('type_contrat');
    }
};
