<?php

namespace App\Http\Controllers\setup;

use App\Models\setup\LicenseType;
use Illuminate\Http\Request;
use App\Exports\LicenseTypesExport;
use App\Imports\LicenseTypesImport;
use Maatwebsite\Excel\Facades\Excel;
use App\Http\Controllers\Controller;

class LicenseTypeController extends Controller
{


    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $query = LicenseType::query();
        if ($search = $request->input('search')) {
            $query->where('name', 'like', "%{$search}%");
        }
        if ($status = $request->input('status')) {
            $query->where('status', $status);
        }
        $licenseTypes = $query->orderBy('name')->paginate(10);
        return response()->json([
            'success' => true,
            'data' => [
                'licenseTypes' => $licenseTypes->items(),
                'pagination' => [
                    'current_page' => $licenseTypes->currentPage(),
                    'per_page' => $licenseTypes->perPage(),
                    'total' => $licenseTypes->total(),
                    'last_page' => $licenseTypes->lastPage(),
                    'from' => $licenseTypes->firstItem(),
                    'to' => $licenseTypes->lastItem(),
                    'has_more_pages' => $licenseTypes->hasMorePages(),
                ]
            ]
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        return response()->json([
            'success' => true,
            'data' => []
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255|unique:license_types,name',
            'description' => 'nullable|string',
        ]);
        $licenseType = LicenseType::create($validated);
        return response()->json([
            'success' => true,
            'message' => 'License Type created successfully',
            'data' => $licenseType
        ]);
    }

    /**
     * Display the specified resource.
     */
    public function show(LicenseType $licenseType)
    {
        return response()->json([
            'success' => true,
            'data' => $licenseType
        ]);
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(LicenseType $licenseType)
    {
        return response()->json([
            'success' => true,
            'data' => $licenseType
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, LicenseType $licenseType)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255|unique:license_types,name,' . $licenseType->id,
            'description' => 'nullable|string',
        ]);
        $licenseType->update($validated);
        return response()->json([
            'success' => true,
            'message' => 'License Type updated successfully',
            'data' => $licenseType
        ]);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(LicenseType $licenseType)
    {
        $licenseType->delete();
        return response()->json([
            'success' => true,
            'message' => 'License Type deleted successfully'
        ]);
    }

    /**
     * Get license types for listing
     */
    public function listingForm()
    {
        $licenseTypes = LicenseType::orderBy('name')->get();
        return response()->json([
            'success' => true,
            'data' => $licenseTypes
        ]);
    }

    /**
     * Generate the Premises Licence Type Listing report.
     */
    public function generateListing(Request $request)
    {
        $request->validate([
            'from' => 'nullable|exists:license_types,id',
            'to' => 'nullable|exists:license_types,id',
            'destination' => 'required|in:screen,printer,file',
        ]);

        $query = LicenseType::query()->orderBy('name');

        if ($request->from) {
            $from = LicenseType::find($request->from);
            $query->where('name', '>=', $from->name);
        }
        if ($request->to) {
            $to = LicenseType::find($request->to);
            $query->where('name', '<=', $to->name);
        }

        $licenseTypes = $query->get();

        if ($request->destination === 'file') {
            // Export as CSV
            $filename = 'premises_license_types_' . now()->format('Ymd_His') . '.csv';
            $headers = [
                'Content-Type' => 'text/csv',
                'Content-Disposition' => "attachment; filename=\"$filename\"",
            ];
            $callback = function() use ($licenseTypes) {
                $handle = fopen('php://output', 'w');
                fputcsv($handle, ['ID', 'Name', 'Description']);
                foreach ($licenseTypes as $type) {
                    fputcsv($handle, [$type->id, $type->name, $type->description]);
                }
                fclose($handle);
            };
            return response()->stream($callback, 200, $headers);
        }

        return response()->json([
            'success' => true,
            'data' => $licenseTypes
        ]);
    }

    /**
     * Export License Types as Excel.
     */
    public function export()
    {
        return Excel::download(new LicenseTypesExport, 'license_types.xlsx');
    }

    /**
     * Import License Types from Excel.
     */
    public function import(Request $request)
    {
        $request->validate([
            'import_file' => 'required|file|mimes:xlsx,csv',
        ]);
        Excel::import(new LicenseTypesImport, $request->file('import_file'));
        return response()->json([
            'success' => true,
            'message' => 'License Types imported successfully'
        ]);
    }

    /**
     * Bulk delete License Types.
     */
    public function bulkDelete(Request $request)
    {
        $ids = $request->input('ids', []);
        if (!empty($ids)) {
            LicenseType::whereIn('id', $ids)->delete();
            return response()->json([
                'success' => true,
                'message' => 'Selected License Types deleted successfully'
            ]);
        }
        return response()->json([
            'success' => false,
            'message' => 'No License Types selected'
        ], 400);
    }
}
