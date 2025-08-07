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
        Schema::create('products', function (Blueprint $table) {
            $table->id();
            
            // Basic Product Information
            $table->string('trade_name');
            $table->string('registration_no')->unique();
            $table->text('active_ingredients');
            $table->string('company');
            $table->enum('status', ['Active', 'Inactive', 'Pending', 'Expired'])->default('Pending');
            $table->date('registration_date')->nullable();
            $table->date('registration_expiry_date')->nullable();
            
            // Technical Details
            $table->string('common_name')->nullable();
            $table->text('chemical_name')->nullable();
            $table->enum('product_classification', [
                'Insecticide', 
                'Herbicide', 
                'Fungicide', 
                'Rodenticide', 
                'Disinfectant',
                'Acaricide',
                'Nematicide',
                'Plant Growth Regulator',
                'Other'
            ])->nullable();
            $table->string('formulation')->nullable();
            $table->string('concentration')->nullable();
            $table->text('main_pest')->nullable();
            
            // Manufacturing Details
            $table->string('manufacturer')->nullable();
            $table->string('country_of_origin')->nullable();
            $table->string('registrant')->nullable();
            $table->string('agent')->nullable();
            $table->string('situation_of_use')->nullable();
            
            // Usage Information
            $table->text('uses')->nullable();
            $table->text('application_method')->nullable();
            $table->text('precautions')->nullable();
            
            // Registration Details
            $table->enum('registration_type', [
                'Full Registration',
                'Provisional Registration',
                'Emergency Registration',
                'Research Registration',
                'Re-registration'
            ])->default('Full Registration');
            
            // Audit fields
            $table->timestamps();
            $table->softDeletes(); // For soft delete instead of hard delete
            
            // Indexes for performance
            $table->index(['trade_name']);
            $table->index(['registration_no']);
            $table->index(['company']);
            $table->index(['status']);
            $table->index(['product_classification']);
            $table->index(['registration_expiry_date']);
            $table->index(['created_at']);
            
            // Composite indexes for common queries
            $table->index(['company', 'status']);
            $table->index(['status', 'registration_expiry_date']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('products');
    }
};
