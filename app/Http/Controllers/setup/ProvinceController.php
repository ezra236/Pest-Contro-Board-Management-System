<?php

namespace App\Http\Controllers\setup;

use App\Http\Controllers\Controller;
use App\Models\setup\Province;
use Illuminate\Http\Request;

class ProvinceController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $query = Province::with('districts');
        if ($search = $request->input('search')) {
            $query->where('name', 'like', "%{$search}%");
        }
        $provinces = $query->orderBy('name')->paginate(10);
        return response()->json([
            'success' => true,
            'data' => [
                'provinces' => $provinces->items(),
                'pagination' => [
                    'current_page' => $provinces->currentPage(),
                    'per_page' => $provinces->perPage(),
                    'total' => $provinces->total(), 
                    'last_page' => $provinces->lastPage(),
                    'from' => $provinces->firstItem(),
                    'to' => $provinces->lastItem(),
                    'has_more_pages' => $provinces->hasMorePages(),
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
            'name' => 'required|string|max:255|unique:provinces',
        ]);
        $province = Province::create($validated);
        return response()->json([
            'success' => true,
            'message' => 'Province created successfully',
            'data' => $province
        ], 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(Province $province)
    {
        $province->load('districts');
        return response()->json([
            'success' => true,
            'data' => $province
        ]);
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Province $province)
    {
        return response()->json([
            'success' => true,
            'data' => $province
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Province $province)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255|unique:provinces,name,' . $province->id,
        ]);
        $province->update($validated);
        return response()->json([
            'success' => true,
            'message' => 'Province updated successfully',
            'data' => $province
        ]);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Province $province)
    {
        if ($province->districts()->count() > 0) {
            return response()->json([
                'success' => false,
                'message' => 'Cannot delete province. It has associated districts.'
            ], 422);
        }
        $province->delete();
        return response()->json([
            'success' => true,
            'message' => 'Province deleted successfully'
        ]);
    }
}
