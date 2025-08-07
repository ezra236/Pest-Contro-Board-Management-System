<?php

namespace App\Http\Controllers\setup;

use App\Models\setup\Street;
use App\Models\setup\Town;
use Illuminate\Http\Request;
use App\Exports\StreetsExport;
use App\Imports\StreetsImport;
use Maatwebsite\Excel\Facades\Excel;
use App\Http\Controllers\Controller;

class StreetController extends Controller
{


    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $query = Street::with('town.subLocation.location.district.province');
        if ($search = $request->input('search')) {
            $query->where('name', 'like', "%$search%")
                  ->orWhereHas('town', function($q) use ($search) {
                      $q->where('name', 'like', "%$search%");
                  });
        }
        if ($townId = $request->input('town_id')) {
            $query->where('town_id', $townId);
        }
        $streets = $query->orderBy('name')->paginate(10);
        return response()->json([
            'success' => true,
            'data' => [
                'streets' => $streets->items(),
                'towns' => Town::with('subLocation.location.district.province')->orderBy('name')->get(),
                'pagination' => [
                    'current_page' => $streets->currentPage(),
                    'per_page' => $streets->perPage(),
                    'total' => $streets->total(),
                    'last_page' => $streets->lastPage(),
                    'from' => $streets->firstItem(),
                    'to' => $streets->lastItem(),
                    'has_more_pages' => $streets->hasMorePages(),
                ]
            ]
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        $towns = Town::orderBy('name')->get();
        if ($towns->isEmpty()) {
            return response()->json([
                'success' => false,
                'message' => 'No towns available. Please add a town first.'
            ], 404);
        }
        return response()->json([
            'success' => true,
            'data' => [
                'towns' => $towns
            ]
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255|unique:streets,name,NULL,id,town_id,' . $request->town_id,
            'town_id' => 'required|exists:towns,id',
            'status' => 'required|in:Active,Inactive',
        ]);
        $street = Street::create($validated);
        return response()->json([
            'success' => true,
            'message' => 'Street added successfully',
            'data' => $street
        ], 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(Street $street)
    {
        return response()->json([
            'success' => true,
            'data' => $street->load('town.subLocation.location.district.province')
        ]);
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Street $street)
    {
        return response()->json([
            'success' => true,
            'data' => [
                'street' => $street,
                'towns' => Town::orderBy('name')->get()
            ]
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Street $street)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255|unique:streets,name,' . $street->id . ',id,town_id,' . $request->town_id,
            'town_id' => 'required|exists:towns,id',
            'status' => 'required|in:Active,Inactive',
        ]);
        $street->update($validated);
        return response()->json([
            'success' => true,
            'message' => 'Street updated successfully',
            'data' => $street
        ]);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Street $street)
    {
        $street->delete();
        return response()->json([
            'success' => true,
            'message' => 'Street deleted successfully'
        ]);
    }

    /**
     * Export Streets as Excel.
     */
    public function export()
    {
        $file = Excel::download(new StreetsExport, 'streets.xlsx');
        return response()->json([
            'success' => true,
            'data' => [
                'file' => base64_encode($file),
                'filename' => 'streets.xlsx'
            ]
        ]);
    }

    /**
     * Import Streets from Excel.
     */
    public function import(Request $request)
    {
        $request->validate([
            'import_file' => 'required|file|mimes:xlsx,csv',
        ]);
        Excel::import(new StreetsImport, $request->file('import_file'));
        return response()->json([
            'success' => true,
            'message' => 'Streets imported successfully'
        ]);
    }
}
