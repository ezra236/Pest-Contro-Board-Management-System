<?php

namespace App\Http\Controllers\setup;

use App\Models\setup\Country;
use Illuminate\Http\Request;
use App\Http\Controllers\Controller;

class CountryController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $query = Country::query();
        if ($search = $request->input('search')) {
            $query->where('name', 'like', "%$search%")
                  ->orWhere('code', 'like', "%$search%")
                  ->orWhere('iso3', 'like', "%$search%")
                  ->orWhere('region', 'like', "%$search%")
                  ->orWhere('currency', 'like', "%$search%")
                  ->orWhere('phone_code', 'like', "%$search%");
        }
        $countries = $query->orderBy('name')->paginate(10);
        return response()->json([
            'success' => true,
            'data' => [
                'countries' => $countries->items(),
                'pagination' => [
                    'current_page' => $countries->currentPage(),
                    'per_page' => $countries->perPage(),
                    'total' => $countries->total(),
                    'last_page' => $countries->lastPage(),
                    'from' => $countries->firstItem(),
                    'to' => $countries->lastItem(),
                    'has_more_pages' => $countries->hasMorePages(),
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
            'name' => 'required|string|max:255|unique:countries',
            'code' => 'required|string|size:2|unique:countries',
            'iso3' => 'nullable|string|size:3|unique:countries',
            'phone_code' => 'nullable|string|max:10',
            'currency' => 'nullable|string|max:10',
            'region' => 'nullable|string|max:100',
            'status' => 'boolean',
        ]);
        $validated['status'] = $request->has('status');
        $country = Country::create($validated);
        return response()->json([
            'success' => true,
            'message' => 'Country created successfully',
            'data' => $country
        ]);
    }

    /**
     * Display the specified resource.
     */
    public function show(Country $country)
    {
        return response()->json([
            'success' => true,
            'data' => $country
        ]);
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Country $country)
    {
        return response()->json([
            'success' => true,
            'data' => $country
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Country $country)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255|unique:countries,name,' . $country->id,
            'code' => 'required|string|size:2|unique:countries,code,' . $country->id,
            'iso3' => 'nullable|string|size:3|unique:countries,iso3,' . $country->id,
            'phone_code' => 'nullable|string|max:10',
            'currency' => 'nullable|string|max:10',
            'region' => 'nullable|string|max:100',
            'status' => 'boolean',
        ]);
        $validated['status'] = $request->has('status');
        $country->update($validated);
        return response()->json([
            'success' => true,
            'message' => 'Country updated successfully',
            'data' => $country
        ]);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Country $country)
    {
        $country->delete();
        return response()->json([
            'success' => true,
            'message' => 'Country deleted successfully'
        ]);
    }
}
