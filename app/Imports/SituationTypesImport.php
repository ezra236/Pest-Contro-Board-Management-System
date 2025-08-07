<?php

namespace App\Imports;

use App\Models\setup\SituationType;
use Maatwebsite\Excel\Concerns\ToModel;
use Maatwebsite\Excel\Concerns\WithHeadingRow;

class SituationTypesImport implements ToModel, WithHeadingRow
{
    public function model(array $row)
    {
        return SituationType::updateOrCreate(
            ['code' => $row['code']],
            [
                'description' => $row['description'] ?? null,
                'usage_category' => $row['usage_category'] ?? null,
                'primary_usage' => $row['primary_usage'] ?? null,
            ]
        );
    }
}