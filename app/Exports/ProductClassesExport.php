<?php
namespace App\Exports;

use App\Models\ProductClass;
use Maatwebsite\Excel\Concerns\FromCollection;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithMapping;

class ProductClassesExport implements FromCollection, WithHeadings, WithMapping
{
    public function collection()
    {
        return ProductClass::all();
    }
    public function headings(): array
    {
        return [
            'ID', 'Name', 'Description', 'Status', 'Product Count', 'Created At'
        ];
    }
    public function map($class): array
    {
        return [
            $class->id,
            $class->name,
            $class->description,
            $class->status,
            $class->products()->count(),
            $class->created_at,
        ];
    }
}