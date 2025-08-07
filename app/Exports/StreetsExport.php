<?php

namespace App\Exports;

use App\Models\setup\Street;
use Maatwebsite\Excel\Concerns\FromCollection;
use Maatwebsite\Excel\Concerns\WithHeadings;

class StreetsExport implements FromCollection, WithHeadings
{
    public function collection()
    {
        return Street::select('id', 'name', 'town_id', 'status')->get();
    }

    public function headings(): array
    {
        return ['ID', 'Name', 'Town ID', 'Status'];
    }
}
