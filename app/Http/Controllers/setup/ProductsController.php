<?php

namespace App\Http\Controllers\setup;

use App\Http\Controllers\Controller;
use App\Models\setup\Product;
use App\Models\setup\ProductRegistrationType;
use App\Models\setup\ProductClass;
use Illuminate\Http\Request;

class ProductsController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $query = Product::query();

        // Search
        if ($search = $request->input('search')) {
            $query->where(function($q) use ($search) {
                $q->where('name', 'like', "%$search%")
                  ->orWhere('registration_number', 'like', "%$search%")
                  ->orWhere('manufacturer', 'like', "%$search%") ;
            });
        }

        // Filter by status
        if ($status = $request->input('status')) {
            $query->where('status', $status);
        }

        // Filter by Product Class
        if ($classId = $request->input('product_class_id')) {
            $query->where('product_class_id', $classId);
        }

        $products = $query->orderBy('created_at', 'desc')->paginate(10);

        return response()->json([
            'success' => true,
            'data' => [
                'products' => $products->items(),
                'pagination' => [
                    'current_page' => $products->currentPage(),
                    'per_page' => $products->perPage(),
                    'total' => $products->total(),
                    'last_page' => $products->lastPage(),
                    'from' => $products->firstItem(),
                    'to' => $products->lastItem(),
                    'has_more_pages' => $products->hasMorePages(),
                ]
            ]
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        $registrationTypes = ProductRegistrationType::orderBy('name')->get();
        $productClasses = [
            'Active' => ProductClass::where('status', 'Active')->orderBy('name')->get(),
            'Inactive' => ProductClass::where('status', 'Inactive')->orderBy('name')->get(),
        ];
        
        return response()->json([
            'success' => true,
            'data' => [
                'registrationTypes' => $registrationTypes,
                'productClasses' => $productClasses
            ]
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'type' => 'required|string|max:255',
            'registration_number' => 'required|string|max:255|unique:products',
            'expiry_date' => 'required|date',
            'manufacturer' => 'nullable|string|max:255',
            'status' => 'required|in:Active,Inactive',
            'product_registration_type_id' => 'nullable|exists:product_registration_types,id',
        ]);
        
        $product = Product::create($validated);
        
        return response()->json([
            'success' => true,
            'message' => 'Product created successfully',
            'data' => $product
        ], 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(Product $product)
    {
        return response()->json([
            'success' => true,
            'data' => $product
        ]);
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Product $product)
    {
        $registrationTypes = ProductRegistrationType::orderBy('name')->get();
        $productClasses = [
            'Active' => ProductClass::where('status', 'Active')->orderBy('name')->get(),
            'Inactive' => ProductClass::where('status', 'Inactive')->orderBy('name')->get(),
        ];
        
        return response()->json([
            'success' => true,
            'data' => [
                'product' => $product,
                'registrationTypes' => $registrationTypes,
                'productClasses' => $productClasses
            ]
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Product $product)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'type' => 'required|string|max:255',
            'registration_number' => 'required|string|max:255|unique:products,registration_number,' . $product->id,
            'expiry_date' => 'required|date',
            'manufacturer' => 'nullable|string|max:255',
            'status' => 'required|in:Active,Inactive',
            'product_registration_type_id' => 'nullable|exists:product_registration_types,id',
        ]);
        
        $product->update($validated);
        
        return response()->json([
            'success' => true,
            'message' => 'Product updated successfully',
            'data' => $product
        ]);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Product $product)
    {
        $product->delete();
        
        return response()->json([
            'success' => true,
            'message' => 'Product deleted successfully'
        ]);
    }

    // Dashboard widget for expiring/expired licenses
    public static function licenseExpiryStats()
    {
        $expiringSoon = \App\Models\License::whereBetween('expiry_date', [now()->toDateString(), now()->addDays(30)->toDateString()])->count();
        $expired = \App\Models\License::where('expiry_date', '<', now()->toDateString())->count();
        
        return response()->json([
            'success' => true,
            'data' => compact('expiringSoon', 'expired')
        ]);
    }

    public static function urgentLicenses()
    {
        $licenses = \App\Models\License::with(['company', 'premises'])
            ->orderByRaw('expiry_date < ? desc', [now()->toDateString()])
            ->orderBy('expiry_date')
            ->limit(5)
            ->get();
            
        return response()->json([
            'success' => true,
            'data' => $licenses
        ]);
    }
}
