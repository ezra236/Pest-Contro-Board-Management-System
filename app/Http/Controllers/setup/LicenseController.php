<?php

namespace App\Http\Controllers\setup;

use App\Models\setup\License;
use App\Models\setup\Company;
use App\Models\setup\Premises;
use App\Models\setup\LicenseType;
use Illuminate\Http\Request;
use App\Http\Controllers\Controller;

class LicenseController extends Controller
{


    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $query = License::with(['company', 'premises', 'licenseType']);
        
        if ($search = $request->input('search')) {
            $query->where('license_number', 'like', "%{$search}%");
        }
        
        if ($status = $request->input('status')) {
            $query->where('status', $status);
        }
        
        if ($licenseTypeId = $request->input('license_type_id')) {
            $query->where('license_type_id', $licenseTypeId);
        }
        
        if ($companyId = $request->input('company_id')) {
            $query->where('company_id', $companyId);
        }

        $licenses = $query->orderByDesc('issue_date')->paginate(10);
        $licenseTypes = LicenseType::orderBy('name')->get();
        $companies = Company::orderBy('name')->get();
        $statuses = ['active', 'expired', 'revoked'];

        return response()->json([
            'success' => true,
            'data' => [
                'licenses' => $licenses->items(),
                'licenseTypes' => $licenseTypes,
                'companies' => $companies,
                'statuses' => $statuses,
                'pagination' => [
                    'current_page' => $licenses->currentPage(),
                    'per_page' => $licenses->perPage(),
                    'total' => $licenses->total(),
                    'last_page' => $licenses->lastPage(),
                    'from' => $licenses->firstItem(),
                    'to' => $licenses->lastItem(),
                    'has_more_pages' => $licenses->hasMorePages(),
                ]
            ]
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        $companies = Company::orderBy('name')->get();
        $premises = Premises::orderBy('name')->get();
        $licenseTypes = LicenseType::orderBy('name')->get();
        
        if ($companies->isEmpty() || $premises->isEmpty() || $licenseTypes->isEmpty()) {
            return response()->json([
                'success' => false,
                'message' => 'You must have at least one Company, Premises, and License Type to create a License.'
            ], 400);
        }

        return response()->json([
            'success' => true,
            'data' => [
                'companies' => $companies,
                'premises' => $premises,
                'licenseTypes' => $licenseTypes,
                'statuses' => ['active', 'expired', 'revoked']
            ]
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'company_id' => 'required|exists:companies,id',
            'premises_id' => 'required|exists:premises,id',
            'license_type_id' => 'required|exists:license_types,id',
            'license_number' => 'required|string|max:255|unique:licenses,license_number',
            'issue_date' => 'required|date',
            'expiry_date' => 'required|date|after_or_equal:issue_date',
            'status' => 'required|string',
            'notes' => 'nullable|string',
        ]);

        $license = License::create($validated);

        return response()->json([
            'success' => true,
            'message' => 'License created successfully',
            'data' => $license
        ]);
    }

    /**
     * Display the specified resource.
     */
    public function show(License $license)
    {
        return response()->json([
            'success' => true,
            'data' => $license->load(['company', 'premises', 'licenseType'])
        ]);
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(License $license)
    {
        return response()->json([
            'success' => true,
            'data' => [
                'license' => $license,
                'companies' => Company::orderBy('name')->get(),
                'premises' => Premises::orderBy('name')->get(),
                'licenseTypes' => LicenseType::orderBy('name')->get(),
                'statuses' => ['active', 'expired', 'revoked']
            ]
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, License $license)
    {
        $validated = $request->validate([
            'company_id' => 'required|exists:companies,id',
            'premises_id' => 'required|exists:premises,id',
            'license_type_id' => 'required|exists:license_types,id',
            'license_number' => 'required|string|max:255|unique:licenses,license_number,' . $license->id,
            'issue_date' => 'required|date',
            'expiry_date' => 'required|date|after_or_equal:issue_date',
            'status' => 'required|string',
            'notes' => 'nullable|string',
        ]);

        $license->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'License updated successfully',
            'data' => $license
        ]);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(License $license)
    {
        $license->delete();
        
        return response()->json([
            'success' => true,
            'message' => 'License deleted successfully'
        ]);
    }

    public function premisesLicensing(Request $request)
    {
        $query = License::with(['company', 'premises', 'licenseType']);
        
        if ($search = $request->input('search')) {
            $query->where(function($q) use ($search) {
                $q->where('license_number', 'like', "%{$search}%")
                  ->orWhereHas('company', function($q2) use ($search) {
                      $q2->where('name', 'like', "%{$search}%");
                  })
                  ->orWhereHas('premises', function($q2) use ($search) {
                      $q2->where('name', 'like', "%{$search}%");
                  });
            });
        }
        
        if ($status = $request->input('status')) {
            $query->where('status', $status);
        }
        
        if ($licenseTypeId = $request->input('license_type_id')) {
            $query->where('license_type_id', $licenseTypeId);
        }
        
        if ($companyId = $request->input('company_id')) {
            $query->where('company_id', $companyId);
        }
        
        if ($premisesId = $request->input('premises_id')) {
            $query->where('premises_id', $premisesId);
        }
        
        if ($expiry = $request->input('expiry')) {
            if ($expiry === 'expired') {
                $query->where('expiry_date', '<', now()->toDateString());
            } elseif ($expiry === 'expiring_soon') {
                $query->whereBetween('expiry_date', [now()->toDateString(), now()->addDays(30)->toDateString()]);
            }
        }

        $licenses = $query->orderByDesc('issue_date')->paginate(15);

        return response()->json([
            'success' => true,
            'data' => [
                'licenses' => $licenses->items(),
                'licenseTypes' => LicenseType::orderBy('name')->get(),
                'companies' => Company::orderBy('name')->get(),
                'premises' => Premises::orderBy('name')->get(),
                'statuses' => ['active', 'expired', 'revoked'],
                'pagination' => [
                    'current_page' => $licenses->currentPage(),
                    'per_page' => $licenses->perPage(),
                    'total' => $licenses->total(),
                    'last_page' => $licenses->lastPage(),
                    'from' => $licenses->firstItem(),
                    'to' => $licenses->lastItem(),
                    'has_more_pages' => $licenses->hasMorePages(),
                ]
            ]
        ]);
    }

    public function renew(License $license)
    {
        return response()->json([
            'success' => true,
            'data' => [
                'license' => $license,
                'companies' => Company::orderBy('name')->get(),
                'premises' => Premises::orderBy('name')->get(),
                'licenseTypes' => LicenseType::orderBy('name')->get(),
                'statuses' => ['active', 'expired', 'revoked']
            ]
        ]);
    }

    public function renewStore(Request $request, License $license)
    {
        $validated = $request->validate([
            'company_id' => 'required|exists:companies,id',
            'premises_id' => 'required|exists:premises,id',
            'license_type_id' => 'required|exists:license_types,id',
            'license_number' => 'required|string|max:255|unique:licenses,license_number',
            'issue_date' => 'required|date',
            'expiry_date' => 'required|date|after_or_equal:issue_date',
            'status' => 'required|string',
            'notes' => 'nullable|string',
        ]);

        $newLicense = License::create($validated);

        return response()->json([
            'success' => true,
            'message' => 'License renewed successfully',
            'data' => $newLicense
        ]);
    }
}
