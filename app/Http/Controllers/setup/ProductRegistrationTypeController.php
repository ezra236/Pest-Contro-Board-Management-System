<?php
namespace App\Http\Controllers\setup;

use App\Models\setup\ProductRegistrationType;
use Illuminate\Http\Request;
use App\Http\Controllers\Controller;

class ProductRegistrationTypeController extends Controller
{
    public function index(Request $request)
    {
        $query = ProductRegistrationType::query();
        
        // Search functionality
        if ($search = $request->input('search')) {
            $query->where('name', 'like', "%$search%")
                  ->orWhere('description', 'like', "%$search%");
        }
        
        // Pagination
        $perPage = $request->input('per_page', 20);
        $types = $query->orderBy('name')->paginate($perPage);
        
        return response()->json([
            'success' => true,
            'data' => [
                'productRegistrationTypes' => $types->items(),
                'pagination' => [
                    'current_page' => $types->currentPage(),
                    'per_page' => $types->perPage(),
                    'total' => $types->total(),
                    'last_page' => $types->lastPage(),
                    'from' => $types->firstItem(),
                    'to' => $types->lastItem(),
                    'has_more_pages' => $types->hasMorePages(),
                ]
            ]
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|unique:product_registration_types,name',
            'description' => 'nullable|string',
        ]);
        $type = ProductRegistrationType::create($validated);
        return response()->json([
            'success' => true,
            'message' => 'Type created successfully',
            'data' => $type
        ], 201);
    }

    public function show(ProductRegistrationType $productRegistrationType)
    {
        return response()->json([
            'success' => true,
            'data' => $productRegistrationType
        ]);
    }

    public function update(Request $request, ProductRegistrationType $productRegistrationType)
    {
        $validated = $request->validate([
            'name' => 'required|unique:product_registration_types,name,' . $productRegistrationType->id,
            'description' => 'nullable|string',
        ]);
        $productRegistrationType->update($validated);
        return response()->json([
            'success' => true,
            'message' => 'Type updated successfully',
            'data' => $productRegistrationType
        ]);
    }

    public function destroy(ProductRegistrationType $productRegistrationType)
    {
        $productRegistrationType->delete();
        return response()->json([
            'success' => true,
            'message' => 'Type deleted successfully'
        ]);
    }
}