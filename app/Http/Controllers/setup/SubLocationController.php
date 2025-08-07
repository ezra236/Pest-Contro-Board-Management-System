<?php

namespace App\Http\Controllers\setup;

use App\Models\setup\SubLocation;
use App\Models\setup\Location;
use Illuminate\Http\Request;
use App\Http\Controllers\Controller;

class SubLocationController extends Controller
{


    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $query = SubLocation::with('location.district.province');

        if ($search = $request->input('search')) {
            $query->where('name', 'like', "%$search%")
                  ->orWhereHas('location', function($q) use ($search) {
                      $q->where('name', 'like', "%$search%");
                  });
        }

        if ($locationId = $request->input('location_id')) {
            $query->where('location_id', $locationId);
        }

        $subLocations = $query->orderBy('name')->paginate(10);
        $locations = Location::with('district.province')->orderBy('name')->get();

        return response()->json([
            'success' => true,
            'data' => [
                'sub_locations' => $subLocations->items(),
                'locations' => $locations,
                'pagination' => [
                    'current_page' => $subLocations->currentPage(),
                    'per_page' => $subLocations->perPage(),
                    'total' => $subLocations->total(),
                    'last_page' => $subLocations->lastPage(),
                    'from' => $subLocations->firstItem(),
                    'to' => $subLocations->lastItem(),
                    'has_more_pages' => $subLocations->hasMorePages(),
                ]
            ]
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        $locations = Location::orderBy('name')->get();

        if ($locations->isEmpty()) {
            return response()->json([
                'success' => false,
                'message' => 'No locations available. Please add a location first.'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => [
                'locations' => $locations
            ]
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255|unique:sub_locations,name',
            'location_id' => 'required|exists:locations,id',
        ]);

        $subLocation = SubLocation::create($validated);
        return response()->json([
            'success' => true,
            'message' => 'Sub Location created successfully',
            'data' => $subLocation
        ], 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(SubLocation $subLocation)
    {
        $subLocation->load('location.district.province', 'towns');
        return response()->json([
            'success' => true,
            'data' => $subLocation
        ]);
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(SubLocation $subLocation)
    {
        $locations = Location::orderBy('name')->get();

        if ($locations->isEmpty()) {
            return response()->json([
                'success' => false,
                'message' => 'No locations available. Please add a location first.'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => [
                'sub_location' => $subLocation,
                'locations' => $locations
            ]
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, SubLocation $subLocation)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255|unique:sub_locations,name,' . $subLocation->id,
            'location_id' => 'required|exists:locations,id',
        ]);

        $subLocation->update($validated);
        return response()->json([
            'success' => true,
            'message' => 'Sub Location updated successfully',
            'data' => $subLocation
        ]);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(SubLocation $subLocation)
    {
        if ($subLocation->towns()->count() > 0) {
            return response()->json([
                'success' => false,
                'message' => 'Cannot delete sub-location. It has associated towns.'
            ], 409);
        }

        $subLocation->delete();
        return response()->json([
            'success' => true,
            'message' => 'Sub Location deleted successfully'
        ]);
    }
}
