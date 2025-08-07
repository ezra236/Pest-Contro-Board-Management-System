<?php

namespace App\Http\Controllers\setup;

use App\Models\setup\Situation;
use App\Models\setup\SituationType;
use Illuminate\Http\Request;
use App\Exports\SituationsExport;
use App\Imports\SituationsImport;
use Maatwebsite\Excel\Facades\Excel;
use App\Http\Controllers\Controller;

class SituationController extends Controller
{
    public function index(Request $request)
    {
        $query = Situation::with('type');
        if ($search = $request->input('search')) {
            $query->where('name', 'like', "%{$search}%");
        }
        if ($status = $request->input('status')) {
            $query->where('status', $status);
        }
        $situations = $query->orderBy('name')->paginate(10);
        return response()->json($situations);
    }

    public function create()
    {
        $types = SituationType::orderBy('description')->get();
        return response()->json($types);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255|unique:situations,name',
            'description' => 'nullable|string',
            'status' => 'required|in:Active,Inactive',
            'situation_type_id' => 'required|exists:situation_types,id',
        ]);
        $situation = Situation::create($validated);
        return response()->json([
            'message' => 'Situation created successfully',
            'data' => $situation
        ], 201);
    }

    public function edit(Situation $situation)
    {
        $types = SituationType::orderBy('description')->get();
        return response()->json([
            'situation' => $situation,
            'types' => $types
        ]);
    }

    public function update(Request $request, Situation $situation)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255|unique:situations,name,' . $situation->id,
            'description' => 'nullable|string',
            'status' => 'required|in:Active,Inactive',
            'situation_type_id' => 'required|exists:situation_types,id',
        ]);
        $situation->update($validated);
        return response()->json([
            'message' => 'Situation updated successfully',
            'data' => $situation
        ]);
    }

    public function destroy(Situation $situation)
    {
        $situation->delete();
        return response()->json([
            'message' => 'Situation deleted successfully'
        ]);
    }

    /**
     * Export Situations as Excel.
     */
    public function export()
    {
        $file = Excel::download(new SituationsExport, 'situations.xlsx');
        return response()->json([
            'file' => base64_encode($file),
            'filename' => 'situations.xlsx'
        ]);
    }

    /**
     * Import Situations from Excel.
     */
    public function import(Request $request)
    {
        $request->validate([
            'import_file' => 'required|file|mimes:xlsx,csv',
        ]);
        Excel::import(new SituationsImport, $request->file('import_file'));
        return response()->json([
            'message' => 'Situations imported successfully'
        ]);
    }

    /**
     * Bulk delete Situations.
     */
    public function bulkDelete(Request $request)
    {
        $ids = $request->input('ids', []);
        if (!empty($ids)) {
            Situation::whereIn('id', $ids)->delete();
            return response()->json([
                'message' => 'Selected Situations deleted successfully'
            ]);
        }
        return response()->json([
            'message' => 'No Situations selected'
        ], 400);
    }

    /**
     * Get all situation types for dropdown.
     */
    public function getTypes()
    {
        $types = SituationType::orderBy('description')->get();
        return response()->json($types);
    }
}
