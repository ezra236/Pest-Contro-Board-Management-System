<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up() {
        Schema::table('products', function (Blueprint $table) {
            $table->foreignId('product_registration_type_id')->nullable()->after('id')->constrained('product_registration_types')->onDelete('set null');
        });
    }
    public function down() {
        Schema::table('products', function (Blueprint $table) {
            $table->dropForeign(['product_registration_type_id']);
            $table->dropColumn('product_registration_type_id');
        });
    }
};
