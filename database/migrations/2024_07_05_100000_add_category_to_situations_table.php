<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('situations', function (Blueprint $table) {
            $table->unsignedBigInteger('situation_category_id')->nullable()->after('situation_type_id');
            $table->foreign('situation_category_id')->references('id')->on('situation_categories')->onDelete('set null');
        });
    }

    public function down(): void
    {
        Schema::table('situations', function (Blueprint $table) {
            $table->dropForeign(['situation_category_id']);
            $table->dropColumn('situation_category_id');
        });
    }
}; 