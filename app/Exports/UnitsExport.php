<?php

namespace App\Exports;

use App\Models\Unit;
use Maatwebsite\Excel\Concerns\FromCollection;
use Maatwebsite\Excel\Concerns\WithHeadings;

class UnitsExport implements FromCollection, WithHeadings
{
    public function collection()
    {
        return Unit::select('id', 'name', 'symbol', 'description', 'status')->get();
    }

    public function headings(): array
    {
        return ['ID', 'Name', 'Symbol', 'Description', 'Status'];
    }
}
