<?php

namespace App\Exports;

use App\Models\setup\Currency;
use Maatwebsite\Excel\Concerns\FromCollection;
use Maatwebsite\Excel\Concerns\WithHeadings;

class CurrenciesExport implements FromCollection, WithHeadings
{
    public function collection()
    {
        return Currency::select('id', 'name', 'code', 'symbol', 'status')->get();
    }

    public function headings(): array
    {
        return ['ID', 'Name', 'Code', 'Symbol', 'Status'];
    }
}
