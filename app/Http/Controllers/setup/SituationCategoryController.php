<?php

namespace App\Http\Controllers\setup;

use App\Models\setup\SituationCategory;
use Illuminate\Http\Request;
use App\Http\Controllers\Controller;

class SituationCategoryController extends Controller
{
    public function index(Request $request)
    {
        $query = SituationCategory::query();
        if ($search = $request->input('search')) {
            $query->where('name', 'like', "%{$search}%");
        }
        $categories = $query->orderBy('name')->paginate(15);
        return response()->json($categories);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255|unique:situation_categories,name',
        ]);
        $category = SituationCategory::create($validated);
        return response()->json(['message' => 'Category created', 'data' => $category], 201);
    }

    public function update(Request $request, SituationCategory $situationCategory)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255|unique:situation_categories,name,' . $situationCategory->id,
        ]);
        $situationCategory->update($validated);
        return response()->json(['message' => 'Category updated', 'data' => $situationCategory]);
    }

    public function destroy(SituationCategory $situationCategory)
    {
        $situationCategory->delete();
        return response()->json(['message' => 'Category deleted']);
    }

    public function show(SituationCategory $situationCategory)
    {
        return response()->json($situationCategory);
    }
} 