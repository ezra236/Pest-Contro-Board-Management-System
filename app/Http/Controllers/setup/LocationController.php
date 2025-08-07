<?php

namespace App\Http\Controllers\setup;

use App\Models\setup\Location;
use App\Models\setup\District;
use Illuminate\Http\Request;
use App\Http\Controllers\Controller;

class LocationController extends Controller
{


    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $query = Location::with('district.province');
        
        if ($search = $request->input('search')) {
            $query->where('name', 'like', "%{$search}%");
        }
        
        if ($districtId = $request->input('district_id')) {
            $query->where('district_id', $districtId);
        }

        $locations = $query->orderBy('name')->paginate(10);
        $districts = District::orderBy('name')->get();

        return response()->json([
            'success' => true,
            'data' => [
                'locations' => $locations->items(),
                'districts' => $districts,
                'pagination' => [
                    'current_page' => $locations->currentPage(),
                    'per_page' => $locations->perPage(),
                    'total' => $locations->total(),
                    'last_page' => $locations->lastPage(),
                    'from' => $locations->firstItem(),
                    'to' => $locations->lastItem(),
                    'has_more_pages' => $locations->hasMorePages(),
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
            'name' => 'required|string|max:255|unique:locations,name',
            'district_id' => 'required|exists:districts,id',
        ]);

        $location = Location::create($validated);

        return response()->json([
            'success' => true,
            'message' => 'Location created successfully',
            'data' => $location
        ]);
    }

    /**
     * Display the specified resource.
     */
    public function show(Location $location)
    {
        $location->load('district.province', 'subLocations');
        
        return response()->json([
            'success' => true,
            'data' => $location
        ]);
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Location $location)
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
                'location' => $location,
                'districts' => $districts
            ]
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Location $location)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255|unique:locations,name,' . $location->id,
            'district_id' => 'required|exists:districts,id',
        ]);

        $location->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Location updated successfully',
            'data' => $location
        ]);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Location $location)
    {
        if ($location->subLocations()->count() > 0) {
            return response()->json([
                'success' => false,
                'message' => 'Cannot delete location. It has associated sub-locations.'
            ], 400);
        }

        $location->delete();

        return response()->json([
            'success' => true,
            'message' => 'Location deleted successfully'
        ]);
    }
}
