<?php

namespace App\Imports;

use App\Models\Premises;
use Maatwebsite\Excel\Concerns\ToModel;
use Maatwebsite\Excel\Concerns\WithHeadingRow;

class PremisesImport implements ToModel, WithHeadingRow
{
    public function model(array $row)
    {
        if (empty($row['name']) || empty($row['address']) || empty($row['license_type_id'])) {
            return null;
        }
        return new Premises([
            'name' => $row['name'],
            'address' => $row['address'],
            'street_id' => $row['street_id'] ?? null,
            'license_type_id' => $row['license_type_id'],
            'premises_type_id' => $row['premises_type_id'] ?? null,
        ]);
    }
}
