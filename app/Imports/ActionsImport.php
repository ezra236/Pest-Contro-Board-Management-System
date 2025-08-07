<?php

namespace App\Imports;

use App\Models\Action;
use App\Models\Pest;
use Maatwebsite\Excel\Concerns\ToModel;
use Maatwebsite\Excel\Concerns\WithHeadingRow;

class ActionsImport implements ToModel, WithHeadingRow
{
    public function model(array $row)
    {
        $pest = null;
        if (!empty($row['pest'])) {
            $pest = Pest::where('name', $row['pest'])->first();
        }
        return new Action([
            'name' => $row['name'],
            'description' => $row['description'] ?? null,
            'status' => $row['status'] ?? 'Active',
            'category' => $row['category'] ?? null,
            'pest_id' => $pest ? $pest->id : null,
        ]);
    }
}
