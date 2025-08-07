<?php

namespace App\Imports;

use App\Models\Unit;
use Maatwebsite\Excel\Concerns\ToModel;
use Maatwebsite\Excel\Concerns\WithHeadingRow;

class UnitsImport implements ToModel, WithHeadingRow
{
    public function model(array $row)
    {
        if (empty($row['name']) || empty($row['symbol'])) {
            return null;
        }
        return new Unit([
            'name' => $row['name'],
            'symbol' => $row['symbol'],
            'description' => $row['description'] ?? null,
            'status' => $row['status'] ?? 'Active',
        ]);
    }
}
