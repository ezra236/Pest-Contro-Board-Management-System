<?php

namespace App\Http\Controllers\setup;

use App\Models\setup\Premises;
use App\Models\setup\LicenseType;
use App\Models\setup\PremisesType;
use Illuminate\Http\Request;
use App\Exports\PremisesExport;
use App\Imports\PremisesImport;
use Maatwebsite\Excel\Facades\Excel;
use App\Http\Controllers\Controller;

class PremisesController extends Controller
{


    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $query = Premises::with(['licenseType', 'premisesType']);
        
        if ($licenseTypeId = $request->input('license_type_id')) {
            $query->where('license_type_id', $licenseTypeId);
        }
        
        if ($premisesTypeId = $request->input('premises_type_id')) {
            $query->where('premises_type_id', $premisesTypeId);
        }
        
        if ($search = $request->input('search')) {
            $query->where('name', 'like', "%{$search}%");
        }

        $premises = $query->orderBy('name')->paginate(10);
        $licenseTypes = LicenseType::orderBy('name')->get();
        $premisesTypes = PremisesType::orderBy('name')->get();

        return response()->json([
            'success' => true,
            'data' => [
                'premises' => $premises->items(),
                'licenseTypes' => $licenseTypes,
                'premisesTypes' => $premisesTypes,
                'pagination' => [
                    'current_page' => $premises->currentPage(),
                    'per_page' => $premises->perPage(),
                    'total' => $premises->total(),
                    'last_page' => $premises->lastPage(),
                    'from' => $premises->firstItem(),
                    'to' => $premises->lastItem(),
                    'has_more_pages' => $premises->hasMorePages(),
                ]
            ]
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        $licenseTypes = LicenseType::orderBy('name')->get();
        $premisesTypes = PremisesType::orderBy('name')->get();

        if ($licenseTypes->isEmpty()) {
            return response()->json([
                'success' => false,
                'message' => 'You must create a License Type before adding a Premises.'
            ], 400);
        }

        return response()->json([
            'success' => true,
            'data' => [
                'licenseTypes' => $licenseTypes,
                'premisesTypes' => $premisesTypes
            ]
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'address' => 'required|string|max:255',
            'street_id' => 'nullable|exists:streets,id',
            'license_type_id' => 'required|exists:license_types,id',
            'premises_type_id' => 'nullable|exists:premises_types,id',
        ]);

        $premises = Premises::create($validated);

        return response()->json([
            'success' => true,
            'message' => 'Premises created successfully',
            'data' => $premises
        ], 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(Premises $premises)
    {
        return response()->json([
            'success' => true,
            'data' => $premises->load(['licenseType', 'premisesType'])
        ]);
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Premises $premises)
    {
        $licenseTypes = LicenseType::orderBy('name')->get();
        $premisesTypes = PremisesType::orderBy('name')->get();

        return response()->json([
            'success' => true,
            'data' => [
                'premises' => $premises,
                'licenseTypes' => $licenseTypes,
                'premisesTypes' => $premisesTypes
            ]
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Premises $premises)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'address' => 'required|string|max:255',
            'street_id' => 'nullable|exists:streets,id',
            'license_type_id' => 'required|exists:license_types,id',
            'premises_type_id' => 'nullable|exists:premises_types,id',
        ]);

        $premises->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Premises updated successfully',
            'data' => $premises
        ]);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Premises $premises)
    {
        $premises->delete();

        return response()->json([
            'success' => true,
            'message' => 'Premises deleted successfully'
        ]);
    }

    /**
     * Export Premises as Excel.
     */
    public function export()
    {
        return Excel::download(new PremisesExport, 'premises.xlsx');
    }

    /**
     * Import Premises from Excel.
     */
    public function import(Request $request)
    {
        $request->validate([
            'import_file' => 'required|file|mimes:xlsx,csv',
        ]);

        Excel::import(new PremisesImport, $request->file('import_file'));

        return response()->json([
            'success' => true,
            'message' => 'Premises imported successfully'
        ]);
    }
}
