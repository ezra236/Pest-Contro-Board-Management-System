<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('situation_types', function (Blueprint $table) {
            $table->id();
            $table->string('code')->unique();
            $table->string('description')->nullable();
            $table->string('usage_category');
            $table->string('primary_usage');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('situation_types');
    }
};
