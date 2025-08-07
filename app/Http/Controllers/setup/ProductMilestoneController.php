<?php
namespace App\Http\Controllers\setup;

use Illuminate\Http\Request;
use App\Models\setup\Product;
use App\Models\setup\MilestoneCode;
use App\Http\Controllers\Controller;
use App\Models\setup\ProductMilestone;

class ProductMilestoneController extends Controller
{


    public function index(Request $request)
    {
        $query = ProductMilestone::with(['milestoneCode', 'product'])->orderBy('id');
        
        if ($request->product_id) {
            $query->where('product_id', $request->product_id);
        }
        
        if ($request->milestone_code_id) {
            $query->where('milestone_code_id', $request->milestone_code_id);
        }
        
        if ($request->search) {
            $query->where(function($q) use ($request) {
                $q->where('description', 'like', '%' . $request->search . '%')
                  ->orWhereHas('product', function($productQuery) use ($request) {
                      $productQuery->where('name', 'like', '%' . $request->search . '%');
                  })
                  ->orWhereHas('milestoneCode', function($codeQuery) use ($request) {
                      $codeQuery->where('name', 'like', '%' . $request->search . '%')
                               ->orWhere('code', 'like', '%' . $request->search . '%');
                  });
            });
        }
        
        $milestones = $query->paginate(10);
        $products = Product::orderBy('name')->get();
        $codes = MilestoneCode::orderBy('name')->get();

        return response()->json([
            'success' => true,
            'data' => [
                'milestones' => $milestones->items(),
                'products' => $products,
                'codes' => $codes,
                'pagination' => [
                    'current_page' => $milestones->currentPage(),
                    'per_page' => $milestones->perPage(),
                    'total' => $milestones->total(),
                    'last_page' => $milestones->lastPage(),
                    'from' => $milestones->firstItem(),
                    'to' => $milestones->lastItem(),
                    'has_more_pages' => $milestones->hasMorePages(),
                ]
            ]
        ]);
    }

    public function create()
    {
        $codes = MilestoneCode::orderBy('name')->get();
        $products = Product::orderBy('name')->get();
        
        return response()->json([
            'success' => true,
            'data' => [
                'codes' => $codes,
                'products' => $products
            ]
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'product_id' => 'required|exists:all_products,id',
            'milestone_code_id' => 'required|exists:milestone_codes,id',
            'description' => 'required|string',
            'duration_days' => 'required|integer|min:1',
        ]);

        $milestone = ProductMilestone::create($validated);

        return response()->json([
            'success' => true,
            'message' => 'Milestone created successfully',
            'data' => $milestone
        ], 201);
    }

    public function show(ProductMilestone $productMilestone)
    {
        return response()->json([
            'success' => true,
            'data' => $productMilestone->load(['milestoneCode', 'product'])
        ]);
    }

    public function edit(ProductMilestone $productMilestone)
    {
        $codes = MilestoneCode::orderBy('name')->get();
        $products = Product::orderBy('name')->get();

        return response()->json([
            'success' => true,
            'data' => [
                'milestone' => $productMilestone,
                'codes' => $codes,
                'products' => $products
            ]
        ]);
    }

    public function update(Request $request, ProductMilestone $productMilestone)
    {
        $validated = $request->validate([
            'product_id' => 'required|exists:all_products,id',
            'milestone_code_id' => 'required|exists:milestone_codes,id',
            'description' => 'required|string',
            'duration_days' => 'required|integer|min:1',
        ]);

        $productMilestone->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Milestone updated successfully',
            'data' => $productMilestone
        ]);
    }

    public function destroy(ProductMilestone $productMilestone)
    {
        $productMilestone->delete();

        return response()->json([
            'success' => true,
            'message' => 'Milestone deleted successfully'
        ]);
    }
}
