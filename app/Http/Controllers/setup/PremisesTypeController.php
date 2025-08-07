<?php

namespace App\Http\Controllers\setup;

use App\Models\setup\PremisesType;
use Illuminate\Http\Request;
use App\Http\Controllers\Controller;

class PremisesTypeController extends Controller
{


    public function index(Request $request)
    {
        $query = PremisesType::query();
        if ($search = $request->input('search')) {
            $query->where('name', 'like', "%{$search}%");
        }
        $premisesTypes = $query->orderBy('name')->paginate(10);
        return response()->json([
            'success' => true,
            'data' => [
                'premises_types' => $premisesTypes->items(),
                'pagination' => [
                    'current_page' => $premisesTypes->currentPage(),
                    'per_page' => $premisesTypes->perPage(), 
                    'total' => $premisesTypes->total(),
                    'last_page' => $premisesTypes->lastPage(),
                    'from' => $premisesTypes->firstItem(),
                    'to' => $premisesTypes->lastItem(),
                    'has_more_pages' => $premisesTypes->hasMorePages(),
                ]
            ]
        ]);
    }

    public function create()
    {
        return response()->json([
            'success' => true,
            'data' => []
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255|unique:premises_types,name',
            'description' => 'nullable|string|max:255',
        ]);
        $premisesType = PremisesType::create($validated);
        return response()->json([
            'success' => true,
            'message' => 'Premises Type created successfully',
            'data' => $premisesType
        ], 201);
    }

    public function show(PremisesType $premisesType)
    {
        return response()->json([
            'success' => true,
            'data' => $premisesType
        ]);
    }

    public function update(Request $request, PremisesType $premisesType)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255|unique:premises_types,name,' . $premisesType->id,
            'description' => 'nullable|string|max:255',
        ]);
        $premisesType->update($validated);
        return response()->json([
            'success' => true,
            'message' => 'Premises Type updated successfully',
            'data' => $premisesType
        ]);
    }

    public function destroy(PremisesType $premisesType)
    {
        $premisesType->delete();
        return response()->json([
            'success' => true,
            'message' => 'Premises Type deleted successfully'
        ]);
    }
}
