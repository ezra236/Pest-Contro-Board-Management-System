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
        Schema::table('products', function (Blueprint $table) {
            // Change product_classification from enum to string
            $table->string('product_classification')->nullable()->change();
            
            // Change registration_type from enum to string
            $table->string('registration_type')->nullable()->change();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('products', function (Blueprint $table) {
            // Revert product_classification back to enum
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
            ])->nullable()->change();
            
            // Revert registration_type back to enum
            $table->enum('registration_type', [
                'Full Registration',
                'Provisional Registration',
                'Emergency Registration',
                'Research Registration',
                'Re-registration'
            ])->nullable()->change();
        });
    }
};
