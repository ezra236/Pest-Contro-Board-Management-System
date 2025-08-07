<?php

namespace App\Imports;

use App\Models\LicenseType;
use Maatwebsite\Excel\Concerns\ToModel;
use Maatwebsite\Excel\Concerns\WithHeadingRow;

class LicenseTypesImport implements ToModel, WithHeadingRow
{
    public function model(array $row)
    {
        if (empty($row['name'])) {
            return null;
        }
        return new LicenseType([
            'name' => $row['name'],
            'description' => $row['description'] ?? null,
        ]);
    }
}
