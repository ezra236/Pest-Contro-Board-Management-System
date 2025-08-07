<?php

namespace App\Exports;

use App\Models\Company;
use Maatwebsite\Excel\Concerns\FromCollection;
use Maatwebsite\Excel\Concerns\WithHeadings;

class CompaniesExport implements FromCollection, WithHeadings
{
    public function collection()
    {
        return Company::select('id', 'name', 'address', 'street_id', 'email', 'company_type_id', 'country_id', 'district_id', 'town_id', 'status')->get();
    }

    public function headings(): array
    {
        return ['ID', 'Name', 'Address', 'Street ID', 'Email', 'Company Type ID', 'Country ID', 'District ID', 'Town ID', 'Status'];
    }
}
