<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Renewal;
use Carbon\Carbon;

class RenewalSeeder extends Seeder
{
    public function run()
    {
        $renewals = [
            [
                'registration_no' => 'PCPB(CR)0744',
                'licence_no' => 'PCPB(CR)074430/09/2010',
                'expiry' => '2010-09-30',
                'licence_fees_paid' => 30000.00,
                'receipt_no' => '20681',
                'dated' => '2007-12-06',
                'status' => 'Expired',
                'trade_name' => 'Super Pest Control Pro',
                'formulation' => 'Liquid Concentrate',
                'company' => 'Bayer East Africa Ltd'
            ],
            [
                'registration_no' => 'PCPB (CR) 1219',
                'licence_no' => 'PCPB(CR) 1230/09/2020',
                'expiry' => '2020-09-30',
                'licence_fees_paid' => 30000.00,
                'receipt_no' => 'A83801',
                'dated' => '2018-01-15',
                'status' => 'Expired',
                'trade_name' => 'AgriShield Herbicide',
                'formulation' => 'Water Dispersible Granules',
                'company' => 'Syngenta Kenya Ltd'
            ],
            [
                'registration_no' => 'PCPB (CR) 1219',
                'licence_no' => 'PCPB (CR) 1230/09/2022',
                'expiry' => '2022-09-30',
                'licence_fees_paid' => 20000.00,
                'receipt_no' => 'A91256',
                'dated' => '2021-05-06',
                'status' => 'Expired',
                'trade_name' => 'BioControl Plus',
                'formulation' => 'Emulsifiable Concentrate',
                'company' => 'FMC Agricultural Solutions'
            ],
            [
                'registration_no' => 'PCPB (CR) 1219',
                'licence_no' => 'PCPB (CR) 1230/09/2024',
                'expiry' => '2024-09-30',
                'licence_fees_paid' => 20000.00,
                'receipt_no' => 'A94146',
                'dated' => '2022-04-25',
                'status' => 'Active',
                'trade_name' => 'EcoGuard Insecticide',
                'formulation' => 'Wettable Powder',
                'company' => 'BASF East Africa'
            ],
            [
                'registration_no' => 'PCPB (CR) 1603',
                'licence_no' => 'PCPB (CR) 1630/06/2021',
                'expiry' => '2021-06-30',
                'licence_fees_paid' => 30000.00,
                'receipt_no' => 'A85095',
                'dated' => '2018-11-23',
                'status' => 'Expired',
                'trade_name' => 'CropShield Pro',
                'formulation' => 'Soluble Concentrate',
                'company' => 'Corteva Agriscience'
            ],
            [
                'registration_no' => 'PCPB (CR) 2103',
                'licence_no' => 'PCPB (CR) 2103/12/2024',
                'expiry' => '2024-12-31',
                'licence_fees_paid' => 35000.00,
                'receipt_no' => 'A98765',
                'dated' => '2023-12-15',
                'status' => 'Active',
                'trade_name' => 'MaxiGrow Plus',
                'formulation' => 'Water Soluble Granules',
                'company' => 'Elgon Kenya Limited'
            ],
            [
                'registration_no' => 'PCPB (CR) 1892',
                'licence_no' => 'PCPB (CR) 1892/06/2023',
                'expiry' => '2023-06-30',
                'licence_fees_paid' => 25000.00,
                'receipt_no' => 'A97432',
                'dated' => '2023-05-20',
                'status' => 'Expired',
                'trade_name' => 'BioDefend Ultra',
                'formulation' => 'Suspension Concentrate',
                'company' => 'Osho Chemical Industries Ltd'
            ]
        ];

        foreach ($renewals as $renewal) {
            // Remove is_expired and is_expiring fields since they don't exist in the schema
            Renewal::create($renewal);
        }
    }
}