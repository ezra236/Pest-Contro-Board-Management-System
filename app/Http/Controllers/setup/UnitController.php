<?php

namespace App\Http\Controllers\setup;

use App\Models\setup\Unit;
use Illuminate\Http\Request;
use App\Exports\UnitsExport;
use App\Imports\UnitsImport;
use Maatwebsite\Excel\Facades\Excel;
use App\Http\Controllers\Controller;

class UnitController extends Controller
{
    public function index(Request $request)
    {
        $query = Unit::query();
        if ($search = $request->input('search')) {
            $query->where('name', 'like', "%{$search}%")->orWhere('symbol', 'like', "%{$search}%");
        }
        if ($status = $request->input('status')) {
            $query->where('status', $status);
        }
        $units = $query->orderBy('name')->paginate(10);
        
        return response()->json([
            'success' => true,
            'data' => [
                'units' => $units->items(),
                'pagination' => [
                    'current_page' => $units->currentPage(),
                    'per_page' => $units->perPage(),
                    'total' => $units->total(),
                    'last_page' => $units->lastPage(),
                    'from' => $units->firstItem(),
                    'to' => $units->lastItem(),
                    'has_more_pages' => $units->hasMorePages(),
                ]
            ]
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255|unique:units,name',
            'symbol' => 'required|string|max:10|unique:units,symbol',
            'description' => 'nullable|string',
            'status' => 'required|in:Active,Inactive',
        ]);
        $unit = Unit::create($validated);
        return response()->json([
            'success' => true,
            'message' => 'Unit created successfully',
            'data' => $unit
        ], 201);
    }

    public function show(Unit $unit)
    {
        return response()->json([
            'success' => true,
            'data' => $unit
        ]);
    }

    public function update(Request $request, Unit $unit)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255|unique:units,name,' . $unit->id,
            'symbol' => 'required|string|max:10|unique:units,symbol,' . $unit->id,
            'description' => 'nullable|string',
            'status' => 'required|in:Active,Inactive',
        ]);
        $unit->update($validated);
        return response()->json([
            'success' => true,
            'message' => 'Unit updated successfully',
            'data' => $unit
        ]);
    }

    public function destroy(Unit $unit)
    {
        $unit->delete();
        return response()->json([
            'success' => true,
            'message' => 'Unit deleted successfully'
        ]);
    }

    /**
     * Export Units as Excel.
     */
    public function export()
    {
        $file = Excel::download(new UnitsExport, 'units.xlsx');
        return response()->json([
            'success' => true,
            'data' => [
                'file' => base64_encode($file),
                'filename' => 'units.xlsx'
            ]
        ]);
    }

    /**
     * Import Units from Excel.
     */
    public function import(Request $request)
    {
        $request->validate([
            'import_file' => 'required|file|mimes:xlsx,csv',
        ]);
        Excel::import(new UnitsImport, $request->file('import_file'));
        return response()->json([
            'success' => true,
            'message' => 'Units imported successfully'
        ]);
    }
}
