<?php

namespace App\Imports;

use App\Models\Company;
use Maatwebsite\Excel\Concerns\ToModel;
use Maatwebsite\Excel\Concerns\WithHeadingRow;

class CompaniesImport implements ToModel, WithHeadingRow
{
    public function model(array $row)
    {
        if (empty($row['name']) || empty($row['company_type_id']) || empty($row['country_id'])) {
            return null;
        }
        return new Company([
            'name' => $row['name'],
            'address' => $row['address'] ?? null,
            'street_id' => $row['street_id'] ?? null,
            'email' => $row['email'] ?? null,
            'company_type_id' => $row['company_type_id'],
            'country_id' => $row['country_id'],
            'district_id' => $row['district_id'] ?? null,
            'town_id' => $row['town_id'] ?? null,
            'status' => $row['status'] ?? 'Active',
        ]);
    }
}
