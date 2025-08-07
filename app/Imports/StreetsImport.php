<?php

namespace App\Imports;

use App\Models\setup\Street;
use Maatwebsite\Excel\Concerns\ToModel;
use Maatwebsite\Excel\Concerns\WithHeadingRow;

class StreetsImport implements ToModel, WithHeadingRow
{
    public function model(array $row)
    {
        if (empty($row['name']) || empty($row['town_id'])) {
            return null;
        }
        return new Street([
            'name' => $row['name'],
            'town_id' => $row['town_id'],
            'status' => $row['status'] ?? 'Active',
        ]);
    }
}
