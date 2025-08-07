<?php

namespace App\Exports;

use App\Models\setup\SituationType;
use Maatwebsite\Excel\Concerns\FromCollection;
use Maatwebsite\Excel\Concerns\WithHeadings;

class SituationTypesExport implements FromCollection, WithHeadings
{
    public function collection()
    {
        return SituationType::select('code', 'description', 'usage_category', 'primary_usage')->get();
    }

    public function headings(): array
    {
        return [
            'Code',
            'Description',
            'Usage Category',
            'Primary Usage',
        ];
    }
}
