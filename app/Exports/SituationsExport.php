<?php

namespace App\Exports;

use App\Models\setup\Situation;
use Maatwebsite\Excel\Concerns\FromCollection;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithMapping;

class SituationsExport implements FromCollection, WithHeadings, WithMapping
{
    public function collection()
    {
        return Situation::with('type')->get();
    }

    public function map($situation): array
    {
        return [
            $situation->id,
            $situation->name,
            $situation->description,
            $situation->status,
            $situation->type->description ?? '',
        ];
    }

    public function headings(): array
    {
        return ['ID', 'Name', 'Description', 'Status', 'Type'];
    }
}
