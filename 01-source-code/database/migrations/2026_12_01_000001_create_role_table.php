<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('role')) {
            return; // table déjà créée (ancienne base)
        }

        Schema::create('role', function (Blueprint $table) {
            $table->increments('id_role');
            $table->string('nom_role', 50)->unique();
            $table->string('description')->nullable();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('role');
    }
};
