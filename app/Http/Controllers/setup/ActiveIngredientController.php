<?php

namespace App\Http\Controllers\setup;

use App\Models\setup\ActiveIngredient;
use Illuminate\Http\Request;
use App\Http\Controllers\Controller;

class ActiveIngredientController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $query = ActiveIngredient::query();
        
        if ($search = $request->input('search')) {
            $query->where('name', 'like', "%$search%");
        }

        if ($status = $request->input('status')) {
            $query->where('status', $status);
        }

        $activeIngredients = $query->orderBy('created_at', 'desc')->paginate(10);

        return response()->json([
            'success' => true,
            'data' => [
                'active_ingredients' => $activeIngredients->items(),
                'pagination' => [
                    'current_page' => $activeIngredients->currentPage(),
                    'per_page' => $activeIngredients->perPage(),
                    'total' => $activeIngredients->total(),
                    'last_page' => $activeIngredients->lastPage()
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
            'name' => 'required|string|max:255|unique:active_ingredients',
            'description' => 'nullable|string',
            'status' => 'required|in:Active,Inactive',
        ]);

        $activeIngredient = ActiveIngredient::create($validated);

        return response()->json([
            'success' => true,
            'message' => 'Active Ingredient created successfully',
            'data' => $activeIngredient
        ]);
    }

    /**
     * Display the specified resource.
     */
    public function show(ActiveIngredient $activeIngredient)
    {
        return response()->json([
            'success' => true,
            'data' => $activeIngredient
        ]);
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(ActiveIngredient $activeIngredient)
    {
        return response()->json([
            'success' => true,
            'data' => $activeIngredient
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, ActiveIngredient $activeIngredient)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255|unique:active_ingredients,name,' . $activeIngredient->id,
            'description' => 'nullable|string',
            'status' => 'required|in:Active,Inactive',
        ]);

        $activeIngredient->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Active Ingredient updated successfully',
            'data' => $activeIngredient
        ]);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(ActiveIngredient $activeIngredient)
    {
        $activeIngredient->delete();

        return response()->json([
            'success' => true,
            'message' => 'Active Ingredient deleted successfully'
        ]);
    }
}
