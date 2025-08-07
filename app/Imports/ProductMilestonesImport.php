<?php
namespace App\Imports;

use App\Models\Product;
use App\Models\MilestoneCode;
use App\Models\ProductMilestone;
use Maatwebsite\Excel\Concerns\ToModel;
use Maatwebsite\Excel\Concerns\WithHeadingRow;

class ProductMilestonesImport implements ToModel, WithHeadingRow
{
    public function model(array $row)
    {
        $product = Product::where('name', $row['product'])->first();
        $milestoneCode = MilestoneCode::where('code', $row['milestone_code'])->first();
        if (!$product || !$milestoneCode) {
            return null;
        }
        return new ProductMilestone([
            'product_id' => $product->id,
            'milestone_code_id' => $milestoneCode->id,
            'description' => $row['description'],
            'duration_days' => $row['duration_days'],
        ]);
    }
}
