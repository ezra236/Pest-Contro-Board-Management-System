<?php

namespace App\Http\Controllers\setup;

use App\Models\setup\ProductClass;
use Illuminate\Http\Request;
use App\Exports\ProductClassesExport;
use App\Imports\ProductClassesImport;
use Maatwebsite\Excel\Facades\Excel;
use Barryvdh\DomPDF\Facade\Pdf;
use App\Http\Controllers\Controller;

class ProductClassController extends Controller
{


    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $query = ProductClass::query();
        if ($search = $request->input('search')) {
            $query->where('name', 'like', "%{$search}%");
        }
        if ($status = $request->input('status')) {
            $query->where('status', $status);
        }
        $productClasses = $query->orderBy('name')->paginate(10);

        return response()->json([
            'success' => true,
            'data' => [
                'productClasses' => $productClasses->items(),
                'pagination' => [
                    'current_page' => $productClasses->currentPage(),
                    'per_page' => $productClasses->perPage(),
                    'total' => $productClasses->total(),
                    'last_page' => $productClasses->lastPage(),
                    'from' => $productClasses->firstItem(),
                    'to' => $productClasses->lastItem(),
                    'has_more_pages' => $productClasses->hasMorePages(),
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
            'name' => 'required|string|max:255|unique:product_classes',
            'description' => 'nullable|string',
            'status' => 'required|in:Active,Inactive',
        ]);
        
        $productClass = ProductClass::create($validated);
        
        return response()->json([
            'success' => true,
            'message' => 'Product Class created successfully',
            'data' => $productClass
        ], 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(ProductClass $productClass)
    {
        $products = $productClass->products()->orderBy('name')->paginate(10);
        
        return response()->json([
            'success' => true,
            'data' => [
                'productClass' => $productClass,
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
     * Show the form for editing the specified resource.
     */
    public function edit(ProductClass $productClass)
    {
        return response()->json([
            'success' => true,
            'data' => $productClass
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, ProductClass $productClass)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255|unique:product_classes,name,' . $productClass->id,
            'description' => 'nullable|string',
            'status' => 'required|in:Active,Inactive',
        ]);
        
        $productClass->update($validated);
        
        return response()->json([
            'success' => true,
            'message' => 'Product Class updated successfully',
            'data' => $productClass
        ]);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(ProductClass $productClass)
    {
        $productClass->delete();
        
        return response()->json([
            'success' => true,
            'message' => 'Product Class deleted successfully'
        ]);
    }

    public function export()
    {
        return Excel::download(new ProductClassesExport, 'product_classes.xlsx');
    }

    public function import(Request $request)
    {
        $request->validate([
            'import_file' => 'required|file|mimes:xlsx,csv',
        ]);
        
        Excel::import(new ProductClassesImport, $request->file('import_file'));
        
        return response()->json([
            'success' => true,
            'message' => 'Product Classes imported successfully'
        ]);
    }

    public function pdf(Request $request)
    {
        $query = ProductClass::query();
        if ($search = $request->input('search')) {
            $query->where('name', 'like', "%{$search}%");
        }
        if ($status = $request->input('status')) {
            $query->where('status', $status);
        }
        $productClasses = $query->orderBy('created_at', 'desc')->get();
        $pdf = Pdf::loadView('product_classes.print', compact('productClasses'));
        return $pdf->download('product_classes.pdf');
    }

    public function print(Request $request)
    {
        $query = ProductClass::query();
        if ($search = $request->input('search')) {
            $query->where('name', 'like', "%{$search}%");
        }
        if ($status = $request->input('status')) {
            $query->where('status', $status);
        }
        $productClasses = $query->orderBy('created_at', 'desc')->get();
        
        return response()->json([
            'success' => true,
            'data' => $productClasses
        ]);
    }
}
