<?php

namespace App\Http\Controllers\setup;

use App\Models\setup\SituationType;
use Illuminate\Http\Request;
use Maatwebsite\Excel\Facades\Excel;
use App\Exports\SituationTypesExport;
use App\Imports\SituationTypesImport;
use App\Http\Controllers\Controller;

class SituationTypeController extends Controller
{
    private static array $usageCategories = [
        'HORTICULTURAL',
        'AGRICULTURAL', 
        'INDUSTRIAL',
        'DOMESTIC',
        'OTHER',
    ];
    private static array $primaryUsages = [
        'AGRICULTURAL',
        'HORTICULTURAL',
        'INDUSTRIAL',
        'DOMESTIC',
        'OTHER',
    ];



    public function index(Request $request)
    {
        $query = SituationType::query();
        
        if ($search = $request->input('search')) {
            $query->where(function($q) use ($search) {
                $q->where('code', 'like', "%{$search}%")
                  ->orWhere('description', 'like', "%{$search}%");
            });
        }

        if ($usageCategory = $request->input('usage_category')) {
            $query->where('usage_category', $usageCategory);
        }

        if ($primaryUsage = $request->input('primary_usage')) {
            $query->where('primary_usage', $primaryUsage);
        }

        $situationTypes = $query->orderBy('code')->paginate(15);

        return response()->json([
            'data' => [
                'situation_types' => $situationTypes->items(),
                'usage_categories' => self::$usageCategories,
                'primary_usages' => self::$primaryUsages,
                'pagination' => [
                    'current_page' => $situationTypes->currentPage(),
                    'per_page' => $situationTypes->perPage(),
                    'total' => $situationTypes->total(),
                    'last_page' => $situationTypes->lastPage(),
                    'from' => $situationTypes->firstItem(),
                    'to' => $situationTypes->lastItem(),
                    'has_more_pages' => $situationTypes->hasMorePages(),
                ]
            ]
        ]);
    }

    public function create()
    {
        return response()->json([
            'data' => [
                'usage_categories' => self::$usageCategories,
                'primary_usages' => self::$primaryUsages
            ]
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'code' => 'required|string|max:255|unique:situation_types,code',
            'description' => 'nullable|string|max:255',
            'usage_category' => 'required|string|max:255',
            'primary_usage' => 'required|string|max:255',
        ]);

        $situationType = SituationType::create($validated);

        return response()->json([
            'message' => 'Situation Type created successfully',
            'data' => $situationType
        ], 201);
    }

    public function edit(SituationType $situationType)
    {
        return response()->json([
            'data' => [
                'situation_type' => $situationType,
                'usage_categories' => self::$usageCategories,
                'primary_usages' => self::$primaryUsages
            ]
        ]);
    }

    public function update(Request $request, SituationType $situationType)
    {
        $validated = $request->validate([
            'code' => 'required|string|max:255|unique:situation_types,code,' . $situationType->id,
            'description' => 'nullable|string|max:255',
            'usage_category' => 'required|string|max:255',
            'primary_usage' => 'required|string|max:255',
        ]);

        $situationType->update($validated);

        return response()->json([
            'message' => 'Situation Type updated successfully',
            'data' => $situationType
        ]);
    }

    public function destroy(SituationType $situationType)
    {
        $situationType->delete();
        
        return response()->json([
            'message' => 'Situation Type deleted successfully'
        ]);
    }

    public function export()
    {
        return Excel::download(new SituationTypesExport, 'situation_types.xlsx');
    }

    public function import(Request $request)
    {
        $request->validate([
            'import_file' => 'required|file|mimes:xlsx,csv',
        ]);

        Excel::import(new SituationTypesImport, $request->file('import_file'));

        return response()->json([
            'message' => 'Situation Types imported successfully'
        ]);
    }
}
