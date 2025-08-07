<?php

namespace App\Http\Controllers\setup;

use App\Models\setup\District;
use App\Models\setup\Province;
use Illuminate\Http\Request;
use App\Http\Controllers\Controller;

class DistrictController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $provinces = Province::orderBy('name')->get();
        $query = District::with('province');
        
        if ($provinceId = $request->input('province_id')) {
            $query->where('province_id', $provinceId);
        }

        if ($search = $request->input('search')) {
            $query->where(function($q) use ($search) {
                $q->where('name', 'like', "%$search%")
                  ->orWhereHas('province', function($q2) use ($search) {
                      $q2->where('name', 'like', "%$search%");
                  });
            });
        }

        $districts = $query->orderBy('name')->paginate(10);

        return response()->json([
            'success' => true,
            'data' => [
                'districts' => $districts->items(),
                'provinces' => $provinces,
                'pagination' => [
                    'current_page' => $districts->currentPage(),
                    'per_page' => $districts->perPage(),
                    'total' => $districts->total(),
                    'last_page' => $districts->lastPage(),
                    'from' => $districts->firstItem(),
                    'to' => $districts->lastItem(),
                    'has_more_pages' => $districts->hasMorePages(),
                ]
            ]
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        $provinces = Province::orderBy('name')->get();
        
        if ($provinces->isEmpty()) {
            return response()->json([
                'success' => false,
                'message' => 'No provinces available. Please add a province first.'
            ], 400);
        }

        return response()->json([
            'success' => true,
            'data' => [
                'provinces' => $provinces
            ]
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255|unique:districts',
            'province_id' => 'required|exists:provinces,id',
        ]);

        $district = District::create($validated);

        return response()->json([
            'success' => true,
            'message' => 'District created successfully',
            'data' => $district
        ]);
    }

    /**
     * Display the specified resource.
     */
    public function show(District $district)
    {
        return response()->json([
            'success' => true,
            'data' => $district->load('province')
        ]);
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(District $district)
    {
        $provinces = Province::orderBy('name')->get();
        
        if ($provinces->isEmpty()) {
            return response()->json([
                'success' => false,
                'message' => 'No provinces available. Please add a province first.'
            ], 400);
        }

        return response()->json([
            'success' => true,
            'data' => [
                'district' => $district,
                'provinces' => $provinces
            ]
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, District $district)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255|unique:districts,name,' . $district->id,
            'province_id' => 'required|exists:provinces,id',
        ]);

        $district->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'District updated successfully',
            'data' => $district
        ]);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(District $district)
    {
        $district->delete();

        return response()->json([
            'success' => true,
            'message' => 'District deleted successfully'
        ]);
    }
}
