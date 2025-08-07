<?php

namespace App\Http\Controllers\setup;

use App\Models\setup\Pest;
use Illuminate\Http\Request;
use App\Http\Controllers\Controller;

class PestController extends Controller
{


    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $search = $request->input('search');
        $query = Pest::query();
        if ($search) {
            $query->where('name', 'like', "%{$search}%")
                  ->orWhere('scientific_name', 'like', "%{$search}%");
        }
        $pests = $query->orderBy('name')->paginate(15)->withQueryString();
        return response()->json($pests);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255|unique:pests,name',
            'scientific_name' => 'nullable|string|max:255',
            'description' => 'nullable|string',
            'status' => 'required|in:Active,Inactive',
        ]);
        $pest = Pest::create($validated);
        return response()->json([
            'message' => 'Pest created successfully',
            'data' => $pest
        ], 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(Pest $pest)
    {
        return response()->json($pest);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Pest $pest)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255|unique:pests,name,' . $pest->id,
            'scientific_name' => 'nullable|string|max:255',
            'description' => 'nullable|string',
            'status' => 'required|in:Active,Inactive',
        ]);
        $pest->update($validated);
        return response()->json([
            'message' => 'Pest updated successfully',
            'data' => $pest
        ]);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Pest $pest)
    {
        $pest->delete();
        return response()->json([
            'message' => 'Pest deleted successfully'
        ]);
    }
}
