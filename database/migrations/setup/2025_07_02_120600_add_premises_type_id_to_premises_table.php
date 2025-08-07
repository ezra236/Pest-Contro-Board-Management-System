<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('premises', function (Blueprint $table) {
            $table->foreignId('premises_type_id')->nullable()->constrained('premises_types')->onDelete('set null')->after('license_type_id');
        });
    }

    public function down(): void
    {
        Schema::table('premises', function (Blueprint $table) {
            $table->dropForeign(['premises_type_id']);
            $table->dropColumn('premises_type_id');
        });
    }
};