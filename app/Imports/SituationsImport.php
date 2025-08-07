<?php

namespace App\Imports;

use App\Models\setup\Situation;
use App\Models\setup\SituationType;
use Maatwebsite\Excel\Concerns\ToModel;
use Maatwebsite\Excel\Concerns\WithHeadingRow;

class SituationsImport implements ToModel, WithHeadingRow
{
    public function model(array $row)
    {
        if (empty($row['name']) || empty($row['type'])) {
            return null;
        }
        $type = SituationType::where('description', $row['type'])->first();
        if (!$type) {
            $type = SituationType::create([
                'code' => strtoupper(substr($row['type'], 0, 3)) . rand(100, 999),
                'description' => $row['type'],
                'usage_category' => 'Imported',
                'primary_usage' => 'Imported',
            ]);
        }
        return new Situation([
            'name' => $row['name'],
            'description' => $row['description'] ?? null,
            'status' => $row['status'] ?? 'Active',
            'situation_type_id' => $type->id,
        ]);
    }
}
