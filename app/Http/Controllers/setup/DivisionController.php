<?php

namespace App\Http\Controllers\setup;

use App\Models\setup\Division;
use App\Models\setup\District;
use Illuminate\Http\Request;
use App\Http\Controllers\Controller;

class DivisionController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $districts = District::orderBy('name')->get();
        $query = Division::with('district');
        if ($districtId = $request->input('district_id')) {
            $query->where('district_id', $districtId);
        }
        if ($search = $request->input('search')) {
            $query->where(function($q) use ($search) {
                $q->where('name', 'like', "%$search%")
                  ->orWhereHas('district', function($q2) use ($search) {
                      $q2->where('name', 'like', "%$search%");
                  });
            });
        }
        $divisions = $query->orderBy('name')->paginate(10);

        return response()->json([
            'success' => true,
            'data' => [
                'divisions' => $divisions->items(),
                'districts' => $districts,
                'pagination' => [
                    'current_page' => $divisions->currentPage(),
                    'per_page' => $divisions->perPage(),
                    'total' => $divisions->total(),
                    'last_page' => $divisions->lastPage(),
                    'from' => $divisions->firstItem(),
                    'to' => $divisions->lastItem(),
                    'has_more_pages' => $divisions->hasMorePages(),
                ]
            ]
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        $districts = District::orderBy('name')->get();
        
        if ($districts->isEmpty()) {
            return response()->json([
                'success' => false,
                'message' => 'No districts available. Please add a district first.'
            ], 400);
        }

        return response()->json([
            'success' => true,
            'data' => [
                'districts' => $districts
            ]
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255|unique:divisions',
            'district_id' => 'required|exists:districts,id',
        ]);
        $division = Division::create($validated);

        return response()->json([
            'success' => true,
            'message' => 'Division created successfully',
            'data' => $division
        ]);
    }

    /**
     * Display the specified resource.
     */
    public function show(Division $division)
    {
        return response()->json([
            'success' => true,
            'data' => $division->load('district')
        ]);
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Division $division)
    {
        $districts = District::orderBy('name')->get();
        
        if ($districts->isEmpty()) {
            return response()->json([
                'success' => false,
                'message' => 'No districts available. Please add a district first.'
            ], 400);
        }

        return response()->json([
            'success' => true,
            'data' => [
                'division' => $division,
                'districts' => $districts
            ]
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Division $division)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255|unique:divisions,name,' . $division->id,
            'district_id' => 'required|exists:districts,id',
        ]);
        $division->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Division updated successfully',
            'data' => $division
        ]);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Division $division)
    {
        $division->delete();
        
        return response()->json([
            'success' => true,
            'message' => 'Division deleted successfully'
        ]);
    }
}
