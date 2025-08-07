<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\setup\MilestoneCode;

class MilestoneCodesSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $milestoneCodes = [
            [
                'code' => 'INIT_REV',
                'name' => 'Initial Review'
            ],
            [
                'code' => 'TECH_ASS',
                'name' => 'Technical Assessment'
            ],
            [
                'code' => 'EFF_EVAL',
                'name' => 'Efficacy Evaluation'
            ],
            [
                'code' => 'SAF_ASS',
                'name' => 'Safety Assessment'
            ],
            [
                'code' => 'ENV_REV',
                'name' => 'Environmental Review'
            ],
            [
                'code' => 'TOX_REV',
                'name' => 'Toxicology Review'
            ],
            [
                'code' => 'LAB_REV',
                'name' => 'Laboratory Review'
            ],
            [
                'code' => 'FINAL_APP',
                'name' => 'Final Approval'
            ],
            [
                'code' => 'REG_CERT',
                'name' => 'Registration Certificate'
            ],
            [
                'code' => 'POST_REG',
                'name' => 'Post Registration Monitoring'
            ]
        ];

        foreach ($milestoneCodes as $code) {
            MilestoneCode::create($code);
        }
    }
} 