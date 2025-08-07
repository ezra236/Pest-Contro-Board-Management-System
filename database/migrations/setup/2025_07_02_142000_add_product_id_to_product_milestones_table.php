<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up() {
        Schema::table('product_milestones', function (Blueprint $table) {
            $table->foreignId('product_id')->after('id')->constrained('products')->onDelete('cascade');
        });
    }
    public function down() {
        Schema::table('product_milestones', function (Blueprint $table) {
            $table->dropForeign(['product_id']);
            $table->dropColumn('product_id');
        });
    }
};
