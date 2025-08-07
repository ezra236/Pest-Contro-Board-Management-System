<?php

namespace App\Http\Controllers\setup;

use App\Models\setup\Town;
use App\Models\setup\SubLocation;
use Illuminate\Http\Request;
use App\Http\Controllers\Controller;

class TownController extends Controller
{


    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $query = Town::with('subLocation.location.district.province');
        if ($search = $request->input('search')) {
            $query->where('name', 'like', "%$search%")
                  ->orWhereHas('subLocation', function($q) use ($search) {
                      $q->where('name', 'like', "%$search%");
                  });
        }
        if ($subLocationId = $request->input('sub_location_id')) {
            $query->where('sub_location_id', $subLocationId);
        }
        $towns = $query->orderBy('name')->paginate(10);
        return response()->json([
            'success' => true,
            'data' => [
                'towns' => $towns->items(),
                'sub_locations' => SubLocation::with('location.district.province')->orderBy('name')->get(),
                'pagination' => [
                    'current_page' => $towns->currentPage(),
                    'per_page' => $towns->perPage(),
                    'total' => $towns->total(),
                    'last_page' => $towns->lastPage(),
                    'from' => $towns->firstItem(),
                    'to' => $towns->lastItem(),
                    'has_more_pages' => $towns->hasMorePages(),
                ]
            ]
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        $subLocations = SubLocation::orderBy('name')->get();
        if ($subLocations->isEmpty()) {
            return response()->json([
                'success' => false,
                'message' => 'No sub-locations available. Please add a sub-location first.'
            ], 404);
        }
        return response()->json([
            'success' => true,
            'data' => [
                'sub_locations' => $subLocations
            ]
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255|unique:towns,name',
            'sub_location_id' => 'required|exists:sub_locations,id',
        ]);
        $town = Town::create($validated);
        return response()->json([
            'success' => true,
            'message' => 'Town created successfully',
            'data' => $town
        ], 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(Town $town)
    {
        $town->load('subLocation.location.district.province');
        return response()->json([
            'success' => true,
            'data' => $town
        ]);
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Town $town)
    {
        $subLocations = SubLocation::orderBy('name')->get();
        if ($subLocations->isEmpty()) {
            return response()->json([
                'success' => false,
                'message' => 'No sub-locations available. Please add a sub-location first.'
            ], 404);
        }
        return response()->json([
            'success' => true,
            'data' => [
                'town' => $town,
                'sub_locations' => $subLocations
            ]
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Town $town)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255|unique:towns,name,' . $town->id,
            'sub_location_id' => 'required|exists:sub_locations,id',
        ]);
        $town->update($validated);
        return response()->json([
            'success' => true,
            'message' => 'Town updated successfully',
            'data' => $town
        ]);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Town $town)
    {
        $town->delete();
        return response()->json([
            'success' => true,
            'message' => 'Town deleted successfully'
        ]);
    }
}
