<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\setup\Product;

class ProductsSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $products = [
            [
                'name' => 'FOERTA 200 SC Suspension Concrete',
                'type' => 'Insecticide',
                'registration_number' => 'REG-2024-001',
                'expiry_date' => '2029-12-31',
                'manufacturer' => 'AgroTech Ltd',
                'status' => 'Active'
            ],
            [
                'name' => 'CHLORPYRIFOS TECHNIC',
                'type' => 'Insecticide',
                'registration_number' => 'REG-2024-002',
                'expiry_date' => '2029-12-31',
                'manufacturer' => 'CropCare Industries',
                'status' => 'Active'
            ],
            [
                'name' => 'DOMAIN Emulsiable Concrate',
                'type' => 'Fungicide',
                'registration_number' => 'REG-2024-003',
                'expiry_date' => '2029-12-31',
                'manufacturer' => 'PlantProtect Corp',
                'status' => 'Active'
            ],
            [
                'name' => 'CONSIST MAX WG 75 + Wettable Granule',
                'type' => 'Fungicide',
                'registration_number' => 'REG-2024-004',
                'expiry_date' => '2029-12-31',
                'manufacturer' => 'GreenShield Ltd',
                'status' => 'Active'
            ],
            [
                'name' => 'BADGE 225/225 EC',
                'type' => 'Herbicide',
                'registration_number' => 'REG-2024-005',
                'expiry_date' => '2029-12-31',
                'manufacturer' => 'WeedControl Inc',
                'status' => 'Active'
            ],
            [
                'name' => 'LAMBDA STAR 2.5 EC',
                'type' => 'Insecticide',
                'registration_number' => 'REG-2024-006',
                'expiry_date' => '2029-12-31',
                'manufacturer' => 'InsectShield Ltd',
                'status' => 'Active'
            ],
            [
                'name' => 'EUPIRIMATE 25 EC',
                'type' => 'Fungicide',
                'registration_number' => 'REG-2024-007',
                'expiry_date' => '2029-12-31',
                'manufacturer' => 'FungiFight Corp',
                'status' => 'Active'
            ],
            [
                'name' => 'MILESTONE 250 SC',
                'type' => 'Fungicide',
                'registration_number' => 'REG-2024-008',
                'expiry_date' => '2029-12-31',
                'manufacturer' => 'CropGuard Ltd',
                'status' => 'Active'
            ],
            [
                'name' => 'KARMEX 80 DF',
                'type' => 'Herbicide',
                'registration_number' => 'REG-2024-009',
                'expiry_date' => '2029-12-31',
                'manufacturer' => 'WeedMaster Inc',
                'status' => 'Active'
            ],
            [
                'name' => 'DUCASSE Emulsion oil',
                'type' => 'Fungicide',
                'registration_number' => 'REG-2024-010',
                'expiry_date' => '2029-12-31',
                'manufacturer' => 'OilShield Corp',
                'status' => 'Active'
            ]
        ];

        foreach ($products as $product) {
            Product::create($product);
        }
    }
} 