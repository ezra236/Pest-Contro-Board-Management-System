<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::create('renewals', function (Blueprint $table) {
            $table->id();
            $table->string('registration_no');
            $table->string('licence_no');
            $table->date('expiry');
            $table->decimal('licence_fees_paid', 10, 2);
            $table->string('receipt_no');
            $table->date('dated');
            $table->enum('status', ['Active', 'Expired', 'Pending']);
            $table->string('trade_name');
            $table->string('company')->nullable();
            $table->string('formulation')->nullable();
            $table->foreignId('product_id')->nullable()->constrained('products')->onDelete('set null');
            $table->boolean('is_expired')->default(false);
            $table->boolean('is_expiring')->default(false);
            $table->timestamps();
            $table->softDeletes();

            // Add indexes for commonly queried fields
            $table->index('registration_no');
            $table->index('licence_no');
            $table->index('expiry');
            $table->index('status');
            $table->index('company');
            $table->index(['is_expired', 'is_expiring']);
        });
    }

    public function down()
    {
        Schema::dropIfExists('renewals');
    }
}; 