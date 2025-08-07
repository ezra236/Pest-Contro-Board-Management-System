<?php

namespace App\Exports;

use App\Models\LicenseType;
use Maatwebsite\Excel\Concerns\FromCollection;
use Maatwebsite\Excel\Concerns\WithHeadings;

class LicenseTypesExport implements FromCollection, WithHeadings
{
    public function collection()
    {
        return LicenseType::select('id', 'name', 'description')->get();
    }

    public function headings(): array
    {
        return ['ID', 'Name', 'Description'];
    }
}
