<?php

namespace App\Http\Controllers\setup;

use App\Models\setup\Action;
use Illuminate\Http\Request;
use Maatwebsite\Excel\Facades\Excel;
use App\Exports\ActionsExport;
use App\Imports\ActionsImport;
use App\Models\setup\Pest;
use App\Http\Controllers\Controller;

class ActionController extends Controller
{


    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $search = $request->input('search');
        $query = Action::with('pest');
        if ($search) {
            $query->where('name', 'like', "%{$search}%");
        }
        $actions = $query->orderBy('name')->paginate(15);
        return response()->json([
            'success' => true,
            'data' => $actions
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        $categories = ['Spraying', 'Fumigation', 'Trapping', 'Other'];
        $pests = Pest::orderBy('name')->get();
        return response()->json([
            'success' => true,
            'data' => [
                'categories' => $categories,
                'pests' => $pests
            ]
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255|unique:actions,name',
            'description' => 'nullable|string',
            'status' => 'required|in:Active,Inactive',
            'category' => 'nullable|string|in:Spraying,Fumigation,Trapping,Other',
            'pest_id' => 'nullable|exists:pests,id',
        ]);
        $action = Action::create($validated);
        return response()->json([
            'success' => true,
            'message' => 'Action created successfully',
            'data' => $action->load('pest')
        ]);
    }

    /**
     * Display the specified resource.
     */
    public function show(Action $action)
    {
        return response()->json([
            'success' => true,
            'data' => $action->load('pest')
        ]);
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Action $action)
    {
        $categories = ['Spraying', 'Fumigation', 'Trapping', 'Other'];
        $pests = Pest::orderBy('name')->get();
        return response()->json([
            'success' => true,
            'data' => [
                'action' => $action,
                'categories' => $categories,
                'pests' => $pests
            ]
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Action $action)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255|unique:actions,name,' . $action->id,
            'description' => 'nullable|string',
            'status' => 'required|in:Active,Inactive',
            'category' => 'nullable|string|in:Spraying,Fumigation,Trapping,Other',
            'pest_id' => 'nullable|exists:pests,id',
        ]);
        $action->update($validated);
        return response()->json([
            'success' => true,
            'message' => 'Action updated successfully',
            'data' => $action->fresh()->load('pest')
        ]);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Action $action)
    {
        $action->delete();
        return response()->json([
            'success' => true,
            'message' => 'Action deleted successfully'
        ]);
    }

    public function export()
    {
        return Excel::download(new ActionsExport, 'actions.xlsx');
    }

    public function import(Request $request)
    {
        $request->validate([
            'import_file' => 'required|file|mimes:xlsx,csv',
        ]);
        try {
            Excel::import(new ActionsImport, $request->file('import_file'));
            return response()->json([
                'success' => true,
                'message' => 'Actions imported successfully'
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to import actions: ' . $e->getMessage()
            ], 422);
        }
    }
}
