<?php

namespace App\Http\Controllers\setup;

use App\Http\Controllers\Controller;
use App\Models\setup\CompanyType;
use Illuminate\Http\Request;

class CompanyTypeController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $query = CompanyType::query();
        if ($search = $request->input('search')) {
            $query->where('name', 'like', "%$search%");
        }
        $companyTypes = $query->orderBy('name')->paginate(10);

        return response()->json([
            'success' => true,
            'data' => [
                'company_types' => $companyTypes->items(),
                'pagination' => [
                    'current_page' => $companyTypes->currentPage(),
                    'per_page' => $companyTypes->perPage(),
                    'total' => $companyTypes->total(),
                    'last_page' => $companyTypes->lastPage(),
                    'from' => $companyTypes->firstItem(),
                    'to' => $companyTypes->lastItem(),
                    'has_more_pages' => $companyTypes->hasMorePages(),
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
            'name' => 'required|string|max:255|unique:company_types',
        ]);
        $companyType = CompanyType::create($validated);

        return response()->json([
            'success' => true,
            'message' => 'Company type created successfully',
            'data' => $companyType
        ]);
    }

    /**
     * Display the specified resource.
     */
    public function show(CompanyType $companyType)
    {
        return response()->json([
            'success' => true,
            'data' => $companyType
        ]);
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(CompanyType $companyType)
    {
        return response()->json([
            'success' => true,
            'data' => $companyType
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, CompanyType $companyType)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255|unique:company_types,name,' . $companyType->id,
        ]);
        $companyType->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Company type updated successfully',
            'data' => $companyType
        ]);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(CompanyType $companyType)
    {
        $companyType->delete();

        return response()->json([
            'success' => true,
            'message' => 'Company type deleted successfully'
        ]);
    }
}
