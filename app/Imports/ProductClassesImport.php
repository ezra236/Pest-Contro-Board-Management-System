<?php
namespace App\Imports;

use App\Models\ProductClass;
use Maatwebsite\Excel\Concerns\ToModel;
use Maatwebsite\Excel\Concerns\WithHeadingRow;

class ProductClassesImport implements ToModel, WithHeadingRow
{
    public function model(array $row)
    {
        if (empty($row['name']) || empty($row['status'])) {
            return null;
        }
        return new ProductClass([
            'name' => $row['name'],
            'description' => $row['description'] ?? null,
            'status' => $row['status'],
        ]);
    }
}