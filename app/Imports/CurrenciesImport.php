<?php

namespace App\Imports;

use App\Models\setup\Currency;
use Maatwebsite\Excel\Concerns\ToModel;
use Maatwebsite\Excel\Concerns\WithHeadingRow;

class CurrenciesImport implements ToModel, WithHeadingRow
{
    public function model(array $row)
    {
        if (empty($row['name']) || empty($row['code']) || empty($row['symbol'])) {
            return null;
        }
        return new Currency([
            'name' => $row['name'],
            'code' => $row['code'],
            'symbol' => $row['symbol'],
            'status' => $row['status'] ?? 'Active',
        ]);
    }
}
