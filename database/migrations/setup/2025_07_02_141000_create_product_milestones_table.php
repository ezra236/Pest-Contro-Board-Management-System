<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up() {
        Schema::create('product_milestones', function (Blueprint $table) {
            $table->id();
            $table->foreignId('milestone_code_id')->constrained('milestone_codes')->onDelete('cascade');
            $table->text('description');
            $table->integer('duration_days');
            $table->timestamps();
        });
    }
    public function down() {
        Schema::dropIfExists('product_milestones');
    }
};
