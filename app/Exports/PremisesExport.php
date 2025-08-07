<?php

namespace App\Exports;

use App\Models\Premises;
use Maatwebsite\Excel\Concerns\FromCollection;
use Maatwebsite\Excel\Concerns\WithHeadings;

class PremisesExport implements FromCollection, WithHeadings
{
    public function collection()
    {
        return Premises::select('id', 'name', 'address', 'street_id', 'license_type_id', 'premises_type_id', 'created_at', 'updated_at')->get();
    }

    public function headings(): array
    {
        return ['ID', 'Name', 'Address', 'Street ID', 'License Type ID', 'Premises Type ID', 'Created At', 'Updated At'];
    }
}
