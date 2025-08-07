<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        if (!Schema::hasTable('license_renewals')) {
            Schema::create('license_renewals', function (Blueprint $table) {
                $table->id();
                $table->foreignId('license_id')->constrained('licenses')->onDelete('cascade');
                $table->foreignId('renewed_by')->nullable()->constrained('users')->onDelete('set null');
                $table->date('old_issue_date');
                $table->date('old_expiry_date');
                $table->date('new_issue_date');
                $table->date('new_expiry_date');
                $table->text('notes')->nullable();
                $table->timestamps();
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('license_renewals');
    }
};
