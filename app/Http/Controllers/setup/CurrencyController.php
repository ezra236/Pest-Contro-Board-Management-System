<?php

namespace App\Http\Controllers\setup;

use App\Models\setup\Currency;
use Illuminate\Http\Request;
use App\Exports\CurrenciesExport;
use App\Imports\CurrenciesImport;
use Maatwebsite\Excel\Facades\Excel;
use App\Http\Controllers\Controller;

class CurrencyController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $query = Currency::query();
        if ($search = $request->input('search')) {
            $query->where('name', 'like', "%$search%")
                  ->orWhere('code', 'like', "%$search%")
                  ->orWhere('symbol', 'like', "%$search%");
        }
        if ($status = $request->input('status')) {
            $query->where('status', $status);
        }
        $currencies = $query->orderBy('name')->paginate(10);
        return response()->json([
            'success' => true,
            'data' => [
                'currencies' => $currencies->items(),
                'pagination' => [
                    'current_page' => $currencies->currentPage(),
                    'per_page' => $currencies->perPage(),
                    'total' => $currencies->total(),
                    'last_page' => $currencies->lastPage(),
                    'from' => $currencies->firstItem(),
                    'to' => $currencies->lastItem(),
                    'has_more_pages' => $currencies->hasMorePages(),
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
            'name' => 'required|string|max:255',
            'code' => 'required|string|max:10|unique:currencies,code',
            'symbol' => 'required|string|max:10',
            'status' => 'required|in:Active,Inactive',
        ]);
        $currency = Currency::create($validated);
        return response()->json([
            'success' => true,
            'message' => 'Currency created successfully',
            'data' => $currency
        ]);
    }

    /**
     * Display the specified resource.
     */
    public function show(Currency $currency)
    {
        return response()->json([
            'success' => true,
            'data' => $currency
        ]);
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Currency $currency)
    {
        return response()->json([
            'success' => true,
            'data' => $currency
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Currency $currency)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'code' => 'required|string|max:10|unique:currencies,code,' . $currency->id,
            'symbol' => 'required|string|max:10',
            'status' => 'required|in:Active,Inactive',
        ]);
        $currency->update($validated);
        return response()->json([
            'success' => true,
            'message' => 'Currency updated successfully',
            'data' => $currency
        ]);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Currency $currency)
    {
        $currency->delete();
        return response()->json([
            'success' => true,
            'message' => 'Currency deleted successfully'
        ]);
    }

    /**
     * Export Currencies as Excel.
     */
    public function export()
    {
        return Excel::download(new CurrenciesExport, 'currencies.xlsx');
    }

    /**
     * Import Currencies from Excel.
     */
    public function import(Request $request)
    {
        $request->validate([
            'import_file' => 'required|file|mimes:xlsx,csv',
        ]);
        try {
            Excel::import(new CurrenciesImport, $request->file('import_file'));
            return response()->json([
                'success' => true,
                'message' => 'Currencies imported successfully'
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to import currencies: ' . $e->getMessage()
            ], 422);
        }
    }
}
