<?php

namespace App\Exports;

use App\Models\Formulation;
use Maatwebsite\Excel\Concerns\FromCollection;
use Maatwebsite\Excel\Concerns\WithHeadings;

class FormulationsExport implements FromCollection, WithHeadings
{
    public function collection()
    {
        return Formulation::select('id', 'name', 'description', 'status')->get();
    }

    public function headings(): array
    {
        return ['ID', 'Name', 'Description', 'Status'];
    }
}
