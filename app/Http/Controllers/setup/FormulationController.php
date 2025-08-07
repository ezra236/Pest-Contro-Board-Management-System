<?php

namespace App\Http\Controllers\setup;

use App\Models\setup\Formulation;
use Illuminate\Http\Request;
use App\Exports\FormulationsExport;
use App\Imports\FormulationsImport;
use Maatwebsite\Excel\Facades\Excel;
use App\Http\Controllers\Controller;

class FormulationController extends Controller
{
    public function index(Request $request)
    {
        $query = Formulation::query();
        if ($search = $request->input('search')) {
            $query->where('name', 'like', "%{$search}%");
        }
        if ($status = $request->input('status')) {
            $query->where('status', $status);
        }
        $formulations = $query->orderBy('name')->paginate(10);
        return response()->json([
            'success' => true,
            'data' => [
                'formulations' => $formulations->items(),
                'pagination' => [
                    'current_page' => $formulations->currentPage(),
                    'per_page' => $formulations->perPage(),
                    'total' => $formulations->total(),
                    'last_page' => $formulations->lastPage(),
                    'from' => $formulations->firstItem(),
                    'to' => $formulations->lastItem(),
                    'has_more_pages' => $formulations->hasMorePages(),
                ]
            ]
        ]);
    }

    public function create()
    {
        return response()->json([
            'success' => true,
            'data' => []
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255|unique:formulations,name',
            'description' => 'nullable|string',
            'status' => 'required|in:Active,Inactive',
        ]);
        $formulation = Formulation::create($validated);
        return response()->json([
            'success' => true,
            'message' => 'Formulation created successfully',
            'data' => $formulation
        ]);
    }

    public function edit(Formulation $formulation)
    {
        return response()->json([
            'success' => true,
            'data' => $formulation
        ]);
    }

    public function update(Request $request, Formulation $formulation)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255|unique:formulations,name,' . $formulation->id,
            'description' => 'nullable|string',
            'status' => 'required|in:Active,Inactive',
        ]);
        $formulation->update($validated);
        return response()->json([
            'success' => true,
            'message' => 'Formulation updated successfully',
            'data' => $formulation
        ]);
    }

    public function destroy(Formulation $formulation)
    {
        $formulation->delete();
        return response()->json([
            'success' => true,
            'message' => 'Formulation deleted successfully'
        ]);
    }

    /**
     * Export Formulations as Excel.
     */
    public function export()
    {
        return Excel::download(new FormulationsExport, 'formulations.xlsx');
    }

    /**
     * Import Formulations from Excel.
     */
    public function import(Request $request)
    {
        $request->validate([
            'import_file' => 'required|file|mimes:xlsx,csv',
        ]);
        Excel::import(new FormulationsImport, $request->file('import_file'));
        return response()->json([
            'success' => true,
            'message' => 'Formulations imported successfully'
        ]);
    }

    /**
     * Bulk delete Formulations.
     */
    public function bulkDelete(Request $request)
    {
        $ids = $request->input('ids', []);
        if (!empty($ids)) {
            Formulation::whereIn('id', $ids)->delete();
            return response()->json([
                'success' => true,
                'message' => 'Selected Formulations deleted successfully'
            ]);
        }
        return response()->json([
            'success' => false,
            'message' => 'No Formulations selected'
        ], 400);
    }
}
