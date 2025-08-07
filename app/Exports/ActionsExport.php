<?php

namespace App\Exports;

use App\Models\Action;
use Maatwebsite\Excel\Concerns\FromCollection;
use Maatwebsite\Excel\Concerns\WithHeadings;

class ActionsExport implements FromCollection, WithHeadings
{
    public function collection()
    {
        return Action::with('pest')->get()->map(function ($action) {
            return [
                'id' => $action->id,
                'name' => $action->name,
                'description' => $action->description,
                'status' => $action->status,
                'category' => $action->category,
                'pest' => $action->pest ? $action->pest->name : null,
                'created_at' => $action->created_at,
                'updated_at' => $action->updated_at,
            ];
        });
    }

    public function headings(): array
    {
        return [
            'ID', 'Name', 'Description', 'Status', 'Category', 'Pest', 'Created At', 'Updated At'
        ];
    }
}