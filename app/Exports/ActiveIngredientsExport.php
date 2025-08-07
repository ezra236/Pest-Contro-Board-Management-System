<?php
namespace App\Exports;

use App\Models\ActiveIngredient;
use Maatwebsite\Excel\Concerns\FromCollection;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithMapping;

class ActiveIngredientsExport implements FromCollection, WithHeadings, WithMapping
{
    public function collection()
    {
        return ActiveIngredient::all();
    }
    public function headings(): array
    {
        return [
            'ID', 'Name', 'Description', 'Status', 'Created At'
        ];
    }
    public function map($ingredient): array
    {
        return [
            $ingredient->id,
            $ingredient->name,
            $ingredient->description,
            $ingredient->status,
            $ingredient->created_at,
        ];
    }
}