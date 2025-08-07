<?php

namespace App\Http\Controllers\setup;

use App\Models\setup\Company;
use App\Models\setup\CompanyType;
use Illuminate\Http\Request;
use App\Http\Controllers\Controller;

class CompanyController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $query = Company::with(['companyType']);
        
        // Search functionality
        if ($search = $request->input('search')) {
            $query->where('name', 'like', "%$search%")
                  ->orWhereHas('companyType', function($q) use ($search) {
                      $q->where('name', 'like', "%$search%");
                  });
        }

        // Company type filter
        if ($companyType = $request->input('company_type')) {
            $query->whereHas('companyType', function($q) use ($companyType) {
                $q->where('name', $companyType);
            });
        }

        // Sorting
        $sortBy = $request->input('sort_by', 'name');
        $sortDirection = $request->input('sort_direction', 'asc');
        $query->orderBy($sortBy, $sortDirection);

        // Pagination
        $perPage = $request->input('per_page', 10);
        $companies = $query->paginate($perPage);

        $filterOptions = [
            'company_types' => CompanyType::orderBy('name')->get(),
        ];

        return response()->json([
            'success' => true,
            'data' => [
                'companies' => $companies->items(),
                'pagination' => [
                    'current_page' => $companies->currentPage(),
                    'per_page' => $companies->perPage(),
                    'total' => $companies->total(),
                    'last_page' => $companies->lastPage(),
                    'from' => $companies->firstItem(),
                    'to' => $companies->lastItem(),
                    'has_more_pages' => $companies->hasMorePages(),
                ],
                'filter_options' => $filterOptions,
            ]
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        $companyTypes = CompanyType::orderBy('name')->get();
        if ($companyTypes->isEmpty()) {
            return response()->json([
                'success' => false,
                'message' => 'No company types available. Please add a company type first.'
            ], 422);
        }
        
        return response()->json([
            'success' => true,
            'data' => [
                'company_types' => $companyTypes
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
            'address' => 'nullable|string|max:255',
            'street' => 'nullable|string',
            'company_type_id' => 'required|exists:company_types,id',
        ]);

        $company = Company::create($validated);

        return response()->json([
            'success' => true,
            'message' => 'Company created successfully',
            'data' => $company->load(['companyType'])
        ]);
    }

    /**
     * Display the specified resource.
     */
    public function show(Company $company)
    {
        return response()->json([
            'success' => true,
            'data' => $company->load(['companyType'])
        ]);
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Company $company)
    {
        $companyTypes = CompanyType::orderBy('name')->get();
        if ($companyTypes->isEmpty()) {
            return response()->json([
                'success' => false,
                'message' => 'No company types available. Please add a company type first.'
            ], 422);
        }

        return response()->json([
            'success' => true,
            'data' => [
                'company' => $company,
                'company_types' => $companyTypes
            ]
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Company $company)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'address' => 'nullable|string|max:255',
            'street' => 'nullable|string',
            'company_type_id' => 'required|exists:company_types,id',
        ]);

        $company->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Company updated successfully',
            'data' => $company->load(['companyType'])
        ]);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Company $company)
    {
        $company->delete();

        return response()->json([
            'success' => true,
            'message' => 'Company deleted successfully'
        ]);
    }
}
