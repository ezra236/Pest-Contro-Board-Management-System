<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\setup\Product;
use App\Models\setup\MilestoneCode;
use App\Models\setup\ProductMilestone;

class ProductMilestonesSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $products = Product::all();
        $milestoneCodes = MilestoneCode::all();

        if ($products->isEmpty() || $milestoneCodes->isEmpty()) {
            return;
        }

        $sampleMilestones = [
            [
                'product_id' => $products->first()->id,
                'milestone_code_id' => $milestoneCodes->where('code', 'INIT_REV')->first()->id,
                'description' => 'Complete initial technical review of application documents including formulation, labeling, and supporting data.',
                'duration_days' => 14
            ],
            [
                'product_id' => $products->first()->id,
                'milestone_code_id' => $milestoneCodes->where('code', 'TECH_ASS')->first()->id,
                'description' => 'Conduct comprehensive technical assessment of product specifications and manufacturing process.',
                'duration_days' => 21
            ],
            [
                'product_id' => $products->first()->id,
                'milestone_code_id' => $milestoneCodes->where('code', 'EFF_EVAL')->first()->id,
                'description' => 'Evaluate efficacy trial data and field performance studies.',
                'duration_days' => 30
            ],
            [
                'product_id' => $products->skip(1)->first()->id,
                'milestone_code_id' => $milestoneCodes->where('code', 'SAF_ASS')->first()->id,
                'description' => 'Review safety data including toxicology studies and risk assessment.',
                'duration_days' => 25
            ],
            [
                'product_id' => $products->skip(1)->first()->id,
                'milestone_code_id' => $milestoneCodes->where('code', 'ENV_REV')->first()->id,
                'description' => 'Conduct environmental impact assessment and review environmental data.',
                'duration_days' => 28
            ],
            [
                'product_id' => $products->skip(2)->first()->id,
                'milestone_code_id' => $milestoneCodes->where('code', 'TOX_REV')->first()->id,
                'description' => 'Review toxicological studies and assess potential health risks.',
                'duration_days' => 20
            ],
            [
                'product_id' => $products->skip(2)->first()->id,
                'milestone_code_id' => $milestoneCodes->where('code', 'LAB_REV')->first()->id,
                'description' => 'Review laboratory analysis results and quality control data.',
                'duration_days' => 15
            ],
            [
                'product_id' => $products->skip(3)->first()->id,
                'milestone_code_id' => $milestoneCodes->where('code', 'FINAL_APP')->first()->id,
                'description' => 'Final approval process including committee review and decision.',
                'duration_days' => 10
            ],
            [
                'product_id' => $products->skip(3)->first()->id,
                'milestone_code_id' => $milestoneCodes->where('code', 'REG_CERT')->first()->id,
                'description' => 'Issue registration certificate and update official records.',
                'duration_days' => 5
            ],
            [
                'product_id' => $products->skip(4)->first()->id,
                'milestone_code_id' => $milestoneCodes->where('code', 'POST_REG')->first()->id,
                'description' => 'Post-registration monitoring and compliance verification.',
                'duration_days' => 60
            ]
        ];

        foreach ($sampleMilestones as $milestone) {
            ProductMilestone::create($milestone);
        }
    }
} 