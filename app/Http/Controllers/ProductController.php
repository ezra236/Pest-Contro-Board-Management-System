<?php

namespace App\Http\Controllers;

use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\DB;
use Illuminate\Http\Response;

class ProductController extends Controller
{
    /**
     * Display a paginated listing of products with search and filters
     *
     * @param Request $request
     * @return JsonResponse
     */
    public function index(Request $request): JsonResponse
    {
        try {
            $perPage = $request->get('per_page', 10);
            $search = $request->get('search', '');
            $status = $request->get('status', '');
            $company = $request->get('company', '');
            $classification = $request->get('classification', '');
            $sortBy = $request->get('sort_by', 'created_at');
            $sortDirection = $request->get('sort_direction', 'desc');

            // Validate pagination parameters
            $perPage = max(1, min(100, $perPage)); // Limit between 1 and 100

            // Build query with filters
            $query = Product::query();

            // Apply search
            if (!empty($search)) {
                $query->search($search);
            }

            // Apply filters
            if (!empty($status)) {
                $query->byStatus($status);
            }

            if (!empty($company)) {
                $query->byCompany($company);
            }

            if (!empty($classification)) {
                $query->byClassification($classification);
            }

            // Apply sorting
            $allowedSortFields = [
                'trade_name', 'registration_no', 'company', 'status', 
                'registration_date', 'registration_expiry_date', 'created_at'
            ];
            
            if (in_array($sortBy, $allowedSortFields)) {
                $query->orderBy($sortBy, $sortDirection);
            }

            // Get paginated results
            $products = $query->paginate($perPage);

            // Get statistics
            $statistics = Product::getStatistics();

            // Get filter options
            $companies = Product::getUniqueCompanies();
            $classifications = Product::select('product_classification')
                                    ->distinct()
                                    ->whereNotNull('product_classification')
                                    ->orderBy('product_classification')
                                    ->pluck('product_classification');

            return response()->json([
                'success' => true,
                'message' => 'Products retrieved successfully',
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
                    ],
                    'filters' => [
                        'search' => $search,
                        'status' => $status,
                        'company' => $company,
                        'classification' => $classification,
                    ],
                    'filter_options' => [
                        'companies' => $companies,
                        'classifications' => $classifications,
                        'statuses' => ['Active', 'Inactive', 'Pending', 'Expired'],
                    ],
                    'statistics' => $statistics,
                ]
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error retrieving products',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Store a newly created product
     *
     * @param Request $request
     * @return JsonResponse
     */
    public function store(Request $request): JsonResponse
    {
        try {
            // Get valid values from database for dynamic validation
            $validProductClassifications = \App\Models\setup\ProductClass::where('status', 'Active')->pluck('name')->toArray();
            $validRegistrationTypes = \App\Models\setup\ProductRegistrationType::pluck('name')->toArray();
            
            $validator = Validator::make($request->all(), [
                'trade_name' => 'required|string|max:255',
                'registration_no' => 'required|string|unique:products,registration_no|max:255',
                'active_ingredients' => 'required|string',
                'company' => 'required|string|max:255',
                'status' => 'required|in:Active,Inactive,Pending,Expired',
                'registration_date' => 'nullable|date',
                'registration_expiry_date' => 'nullable|date|after:registration_date',
                'common_name' => 'nullable|string|max:255',
                'chemical_name' => 'nullable|string',
                'product_classification' => 'nullable|in:' . implode(',', $validProductClassifications),
                'formulation' => 'nullable|string|max:255',
                'concentration' => 'nullable|string|max:255',
                'main_pest' => 'nullable|string',
                'manufacturer' => 'nullable|string|max:255',
                'country_of_origin' => 'nullable|string|max:255',
                'registrant' => 'nullable|string|max:255',
                'agent' => 'nullable|string|max:255',
                'situation_of_use' => 'nullable|string|max:255',
                'uses' => 'nullable|string',
                'application_method' => 'nullable|string',
                'precautions' => 'nullable|string',
                'registration_type' => 'nullable|in:' . implode(',', $validRegistrationTypes),
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Validation failed',
                    'errors' => $validator->errors()
                ], 422);
            }

            $product = Product::create($validator->validated());

            return response()->json([
                'success' => true,
                'message' => 'Product created successfully',
                'data' => $product
            ], 201);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error creating product',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Display the specified product
     *
     * @param int $id
     * @return JsonResponse
     */
    public function show(int $id): JsonResponse
    {
        try {
            $product = Product::findOrFail($id);

            return response()->json([
                'success' => true,
                'message' => 'Product retrieved successfully',
                'data' => $product
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Product not found',
                'error' => $e->getMessage()
            ], 404);
        }
    }

    /**
     * Update the specified product
     *
     * @param Request $request
     * @param int $id
     * @return JsonResponse
     */
    public function update(Request $request, int $id): JsonResponse
    {
        try {
            $product = Product::findOrFail($id);

            // Get valid values from database for dynamic validation
            $validProductClassifications = \App\Models\setup\ProductClass::where('status', 'Active')->pluck('name')->toArray();
            $validRegistrationTypes = \App\Models\setup\ProductRegistrationType::pluck('name')->toArray();

            $validator = Validator::make($request->all(), [
                'trade_name' => 'required|string|max:255',
                'registration_no' => 'required|string|max:255|unique:products,registration_no,' . $id,
                'active_ingredients' => 'required|string',
                'company' => 'required|string|max:255',
                'status' => 'required|in:Active,Inactive,Pending,Expired',
                'registration_date' => 'nullable|date',
                'registration_expiry_date' => 'nullable|date|after:registration_date',
                'common_name' => 'nullable|string|max:255',
                'chemical_name' => 'nullable|string',
                'product_classification' => 'nullable|in:' . implode(',', $validProductClassifications),
                'formulation' => 'nullable|string|max:255',
                'concentration' => 'nullable|string|max:255',
                'main_pest' => 'nullable|string',
                'manufacturer' => 'nullable|string|max:255',
                'country_of_origin' => 'nullable|string|max:255',
                'registrant' => 'nullable|string|max:255',
                'agent' => 'nullable|string|max:255',
                'situation_of_use' => 'nullable|string|max:255',
                'uses' => 'nullable|string',
                'application_method' => 'nullable|string',
                'precautions' => 'nullable|string',
                'registration_type' => 'nullable|in:' . implode(',', $validRegistrationTypes),
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Validation failed',
                    'errors' => $validator->errors()
                ], 422);
            }

            $product->update($validator->validated());

            return response()->json([
                'success' => true,
                'message' => 'Product updated successfully',
                'data' => $product->fresh()
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error updating product',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Remove the specified product (soft delete)
     *
     * @param int $id
     * @return JsonResponse
     */
    public function destroy(int $id): JsonResponse
    {
        try {
            $product = Product::findOrFail($id);
            $productName = $product->trade_name;
            
            $product->delete();

            return response()->json([
                'success' => true,
                'message' => "Product '{$productName}' deleted successfully"
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error deleting product',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get products statistics
     *
     * @return JsonResponse
     */
    public function statistics(): JsonResponse
    {
        try {
            $statistics = Product::getStatistics();

            return response()->json([
                'success' => true,
                'message' => 'Statistics retrieved successfully',
                'data' => $statistics
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error retrieving statistics',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get filter options for dropdowns
     *
     * @return JsonResponse
     */
    public function filterOptions(): JsonResponse
    {
        try {
            $companies = Product::getUniqueCompanies();
            $classifications = Product::select('product_classification')
                                    ->distinct()
                                    ->whereNotNull('product_classification')
                                    ->orderBy('product_classification')
                                    ->pluck('product_classification');

            return response()->json([
                'success' => true,
                'message' => 'Filter options retrieved successfully',
                'data' => [
                    'companies' => $companies,
                    'classifications' => $classifications,
                    'statuses' => ['Active', 'Inactive', 'Pending', 'Expired'],
                    'registration_types' => [
                        'Full Registration',
                        'Provisional Registration', 
                        'Emergency Registration',
                        'Research Registration',
                        'Re-registration'
                    ]
                ]
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error retrieving filter options',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get products that are expiring soon
     *
     * @param Request $request
     * @return JsonResponse
     */
    public function expiringSoon(Request $request): JsonResponse
    {
        try {
            $days = $request->get('days', 90);
            $perPage = $request->get('per_page', 10);

            $products = Product::expiringSoon($days)
                              ->orderBy('registration_expiry_date', 'asc')
                              ->paginate($perPage);

            return response()->json([
                'success' => true,
                'message' => 'Expiring products retrieved successfully',
                'data' => [
                    'products' => $products->items(),
                    'pagination' => [
                        'current_page' => $products->currentPage(),
                        'per_page' => $products->perPage(),
                        'total' => $products->total(),
                        'last_page' => $products->lastPage(),
                    ]
                ]
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error retrieving expiring products',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get analytics dashboard data
     *
     * @param Request $request
     * @return JsonResponse
     */
    public function analyticsOverview(Request $request): JsonResponse
    {
        try {
            // Apply filters if provided
            $query = Product::query();
            
            if ($request->filled('company')) {
                $query->where('company', $request->get('company'));
            }
            
            if ($request->filled('status')) {
                $query->where('status', $request->get('status'));
            }
            
            if ($request->filled('classification')) {
                $query->where('product_classification', $request->get('classification'));
            }
            
            if ($request->filled('search')) {
                $query->search($request->get('search'));
            }

            // Date range filter
            if ($request->filled('date_range') && $request->get('date_range') !== 'all') {
                $dateRange = $request->get('date_range');
                $startDate = now();
                
                switch ($dateRange) {
                    case '30d':
                        $startDate = now()->subDays(30);
                        break;
                    case '90d':
                        $startDate = now()->subDays(90);
                        break;
                    case '1y':
                        $startDate = now()->subYear();
                        break;
                    case '2y':
                        $startDate = now()->subYears(2);
                        break;
                }
                
                $query->where('registration_date', '>=', $startDate);
            }

            $products = $query->get();

            // Generate analytics data
            $analytics = [
                'metrics' => [
                    'total_products' => $products->count(),
                    'active_products' => $products->where('status', 'Active')->count(),
                    'pending_products' => $products->where('status', 'Pending')->count(),
                    'expiring_soon' => $products->filter(function ($product) {
                        return $product->registration_expiry_date && 
                               $product->registration_expiry_date->between(now(), now()->addDays(90));
                    })->count(),
                ],
                'status_distribution' => $this->getStatusDistribution($products),
                'classification_distribution' => $this->getClassificationDistribution($products),
                'company_distribution' => $this->getCompanyDistribution($products),
            ];

            return response()->json([
                'success' => true,
                'message' => 'Analytics overview retrieved successfully',
                'data' => $analytics
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error retrieving analytics overview',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get registration trends data
     *
     * @param Request $request
     * @return JsonResponse
     */
    public function registrationTrends(Request $request): JsonResponse
    {
        try {
            $months = $request->get('months', 12);
            
            $trends = [];
            
            for ($i = $months - 1; $i >= 0; $i--) {
                $date = now()->subMonths($i);
                $startOfMonth = $date->copy()->startOfMonth();
                $endOfMonth = $date->copy()->endOfMonth();
                
                $count = Product::whereBetween('registration_date', [$startOfMonth, $endOfMonth])->count();
                
                $trends[] = [
                    'month' => $date->format('M Y'),
                    'count' => $count
                ];
            }

            return response()->json([
                'success' => true,
                'message' => 'Registration trends retrieved successfully',
                'data' => $trends
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error retrieving registration trends',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get expiry forecast data
     *
     * @param Request $request
     * @return JsonResponse
     */
    public function expiryForecast(Request $request): JsonResponse
    {
        try {
            $months = $request->get('months', 12);
            
            $forecast = [];
            
            for ($i = 0; $i < $months; $i++) {
                $date = now()->addMonths($i);
                $startOfMonth = $date->copy()->startOfMonth();
                $endOfMonth = $date->copy()->endOfMonth();
                
                $count = Product::whereBetween('registration_expiry_date', [$startOfMonth, $endOfMonth])->count();
                
                $forecast[] = [
                    'month' => $date->format('M Y'),
                    'expiring' => $count
                ];
            }

            return response()->json([
                'success' => true,
                'message' => 'Expiry forecast retrieved successfully',
                'data' => $forecast
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error retrieving expiry forecast',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get pending products for compliance view
     *
     * @param Request $request
     * @return JsonResponse
     */
    public function pendingProducts(Request $request): JsonResponse
    {
        try {
            $limit = $request->get('limit', 10);
            
            $products = Product::where('status', 'Pending')
                              ->orderBy('created_at', 'desc')
                              ->take($limit)
                              ->get(['id', 'trade_name', 'company', 'created_at', 'status']);

            return response()->json([
                'success' => true,
                'message' => 'Pending products retrieved successfully',
                'data' => $products
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error retrieving pending products',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Helper method to get status distribution
     */
    private function getStatusDistribution($products)
    {
        $statusCounts = $products->groupBy('status')->map->count();
        $colors = [
            'Active' => '#10B981',
            'Inactive' => '#EF4444', 
            'Pending' => '#F59E0B',
            'Expired' => '#6B7280'
        ];

        return $statusCounts->map(function ($count, $status) use ($colors) {
            return [
                'name' => $status,
                'value' => $count,
                'color' => $colors[$status] ?? '#9CA3AF'
            ];
        })->values();
    }

    /**
     * Helper method to get classification distribution
     */
    private function getClassificationDistribution($products)
    {
        return $products->whereNotNull('product_classification')
                       ->groupBy('product_classification')
                       ->map->count()
                       ->map(function ($count, $classification) {
                           return [
                               'name' => $classification,
                               'value' => $count
                           ];
                       })->values();
    }

    /**
     * Helper method to get company distribution (top 10)
     */
    private function getCompanyDistribution($products)
    {
        return $products->groupBy('company')
                       ->map->count()
                       ->sortDesc()
                       ->take(10)
                       ->map(function ($count, $company) {
                           return [
                               'name' => $company,
                               'value' => $count
                           ];
                       })->values();
    }

    /**
     * Export analytics data as CSV
     *
     * @param Request $request
     * @return Response
     */
    public function exportAnalyticsCSV(Request $request)
    {
        try {
            // Get the same data as analytics overview
            $query = Product::query();
            
            if ($request->filled('company')) {
                $query->where('company', $request->get('company'));
            }
            
            if ($request->filled('status')) {
                $query->where('status', $request->get('status'));
            }
            
            if ($request->filled('classification')) {
                $query->where('product_classification', $request->get('classification'));
            }
            
            if ($request->filled('search')) {
                $query->search($request->get('search'));
            }

            // Date range filter
            if ($request->filled('date_range') && $request->get('date_range') !== 'all') {
                $dateRange = $request->get('date_range');
                $startDate = now();
                
                switch ($dateRange) {
                    case '30d':
                        $startDate = now()->subDays(30);
                        break;
                    case '90d':
                        $startDate = now()->subDays(90);
                        break;
                    case '1y':
                        $startDate = now()->subYear();
                        break;
                    case '2y':
                        $startDate = now()->subYears(2);
                        break;
                }
                
                $query->where('registration_date', '>=', $startDate);
            }

            $products = $query->get();

            // Create CSV content
            $csvData = [];
            
            // Add headers
            $csvData[] = [
                'Trade Name',
                'Registration No',
                'Company',
                'Status',
                'Classification',
                'Active Ingredients',
                'Registration Date',
                'Expiry Date',
                'Formulation',
                'Concentration'
            ];

            // Add product data
            foreach ($products as $product) {
                $csvData[] = [
                    $product->trade_name,
                    $product->registration_no,
                    $product->company,
                    $product->status,
                    $product->product_classification ?? 'N/A',
                    $product->active_ingredients,
                    $product->registration_date ? $product->registration_date->format('Y-m-d') : 'N/A',
                    $product->registration_expiry_date ? $product->registration_expiry_date->format('Y-m-d') : 'N/A',
                    $product->formulation ?? 'N/A',
                    $product->concentration ?? 'N/A'
                ];
            }

            // Generate CSV content
            $filename = 'pcpb_analytics_' . now()->format('Y-m-d_H-i-s') . '.csv';
            
            $headers = [
                'Content-Type' => 'text/csv',
                'Content-Disposition' => 'attachment; filename="' . $filename . '"',
            ];

            $callback = function() use ($csvData) {
                $file = fopen('php://output', 'w');
                foreach ($csvData as $row) {
                    fputcsv($file, $row);
                }
                fclose($file);
            };

            return response()->stream($callback, 200, $headers);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error exporting CSV',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Export analytics data as PDF
     *
     * @param Request $request
     * @return Response
     */
    public function exportAnalyticsPDF(Request $request)
    {
        try {
            // Get analytics data
            $query = Product::query();
            
            if ($request->filled('company')) {
                $query->where('company', $request->get('company'));
            }
            
            if ($request->filled('status')) {
                $query->where('status', $request->get('status'));
            }
            
            if ($request->filled('classification')) {
                $query->where('product_classification', $request->get('classification'));
            }
            
            if ($request->filled('search')) {
                $query->search($request->get('search'));
            }

            // Date range filter
            if ($request->filled('date_range') && $request->get('date_range') !== 'all') {
                $dateRange = $request->get('date_range');
                $startDate = now();
                
                switch ($dateRange) {
                    case '30d':
                        $startDate = now()->subDays(30);
                        break;
                    case '90d':
                        $startDate = now()->subDays(90);
                        break;
                    case '1y':
                        $startDate = now()->subYear();
                        break;
                    case '2y':
                        $startDate = now()->subYears(2);
                        break;
                }
                
                $query->where('registration_date', '>=', $startDate);
            }

            $products = $query->get();

            // Generate analytics data
            $analytics = [
                'metrics' => [
                    'total_products' => $products->count(),
                    'active_products' => $products->where('status', 'Active')->count(),
                    'pending_products' => $products->where('status', 'Pending')->count(),
                    'expiring_soon' => $products->filter(function ($product) {
                        return $product->registration_expiry_date && 
                               $product->registration_expiry_date->between(now(), now()->addDays(90));
                    })->count(),
                ],
                'status_distribution' => $this->getStatusDistribution($products),
                'classification_distribution' => $this->getClassificationDistribution($products),
                'company_distribution' => $this->getCompanyDistribution($products),
            ];

            // Create simple HTML content for PDF
            $html = '
            <html>
            <head>
                <style>
                    body { font-family: Arial, sans-serif; margin: 20px; }
                    h1 { color: #2D5A27; text-align: center; }
                    h2 { color: #2D5A27; border-bottom: 1px solid #2D5A27; padding-bottom: 5px; }
                    .metrics { display: flex; justify-content: space-around; margin: 20px 0; }
                    .metric { text-align: center; padding: 10px; background: #f8f9fa; border-radius: 5px; }
                    .metric-value { font-size: 24px; font-weight: bold; color: #2D5A27; }
                    .metric-label { font-size: 12px; color: #666; }
                    table { width: 100%; border-collapse: collapse; margin: 20px 0; }
                    th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
                    th { background-color: #2D5A27; color: white; }
                    .footer { margin-top: 30px; text-align: center; font-size: 10px; color: #666; }
                </style>
            </head>
            <body>
                <h1>PCPB Analytics Report</h1>
                <p style="text-align: center; color: #666;">Generated on ' . now()->format('F j, Y \a\t g:i A') . '</p>
                
                <h2>Key Metrics</h2>
                <div class="metrics">
                    <div class="metric">
                        <div class="metric-value">' . $analytics['metrics']['total_products'] . '</div>
                        <div class="metric-label">Total Products</div>
                    </div>
                    <div class="metric">
                        <div class="metric-value">' . $analytics['metrics']['active_products'] . '</div>
                        <div class="metric-label">Active Products</div>
                    </div>
                    <div class="metric">
                        <div class="metric-value">' . $analytics['metrics']['pending_products'] . '</div>
                        <div class="metric-label">Pending Products</div>
                    </div>
                    <div class="metric">
                        <div class="metric-value">' . $analytics['metrics']['expiring_soon'] . '</div>
                        <div class="metric-label">Expiring Soon</div>
                    </div>
                </div>

                <h2>Status Distribution</h2>
                <table>
                    <tr><th>Status</th><th>Count</th><th>Percentage</th></tr>';
            
            foreach ($analytics['status_distribution'] as $status) {
                $percentage = round(($status['value'] / $analytics['metrics']['total_products']) * 100, 1);
                $html .= '<tr><td>' . $status['name'] . '</td><td>' . $status['value'] . '</td><td>' . $percentage . '%</td></tr>';
            }
            
            $html .= '</table>

                <h2>Classification Distribution</h2>
                <table>
                    <tr><th>Classification</th><th>Count</th></tr>';
            
            foreach ($analytics['classification_distribution'] as $classification) {
                $html .= '<tr><td>' . $classification['name'] . '</td><td>' . $classification['value'] . '</td></tr>';
            }
            
            $html .= '</table>

                <h2>Top Companies</h2>
                <table>
                    <tr><th>Company</th><th>Product Count</th></tr>';
            
            foreach ($analytics['company_distribution'] as $company) {
                $html .= '<tr><td>' . $company['name'] . '</td><td>' . $company['value'] . '</td></tr>';
            }
            
            $html .= '</table>

                <div class="footer">
                    <p>Pest Control Products Board (PCPB) - Product Registration Management System</p>
                </div>
            </body>
            </html>';

            // For now, return HTML content with headers that suggest saving as PDF
            // In production, you might want to use a proper PDF library like DomPDF or wkhtmltopdf
            $filename = 'pcpb_analytics_' . now()->format('Y-m-d_H-i-s') . '.html';
            
            return response($html, 200, [
                'Content-Type' => 'text/html',
                'Content-Disposition' => 'attachment; filename="' . $filename . '"',
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error exporting PDF',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Generate expiry report based on filters
     *
     * @param Request $request
     * @return JsonResponse
     */
    public function expiryReport(Request $request): JsonResponse
    {
        try {
            $query = Product::query();

            // Apply date range filters
            if ($request->filled('dateFrom')) {
                $query->where('registration_date', '>=', $request->dateFrom);
            }
            if ($request->filled('dateTo')) {
                $query->where('registration_date', '<=', $request->dateTo);
            }

            // Apply product range filters
            if ($request->filled('productRangeFrom')) {
                $query->where('registration_no', '>=', $request->productRangeFrom);
            }
            if ($request->filled('productRangeTo')) {
                $query->where('registration_no', '<=', $request->productRangeTo);
            }

            // Apply expiry date filter
            if ($request->filled('expiryBefore')) {
                $query->where('registration_expiry_date', '<=', $request->expiryBefore);
            }

            // Apply status filter
            if ($request->filled('registrationStatus')) {
                $query->where('status', $request->registrationStatus);
            }

            // Apply registration type filter
            if ($request->filled('registrationType') && $request->registrationType !== 'All') {
                $query->where('registration_type', $request->registrationType);
            }

            // Apply product type filter
            if ($request->filled('productType') && $request->productType !== 'All') {
                $query->where('product_classification', $request->productType);
            }

            // Get paginated results
            $perPage = $request->get('per_page', 10);
            $products = $query->orderBy('registration_expiry_date', 'asc')
                            ->paginate($perPage);

            return response()->json([
                'success' => true,
                'message' => 'Expiry report generated successfully',
                'products' => $products->items(),
                'pagination' => [
                    'current_page' => $products->currentPage(),
                    'per_page' => $products->perPage(),
                    'total' => $products->total(),
                    'last_page' => $products->lastPage(),
                ]
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error generating expiry report',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Export expiry report as CSV
     *
     * @param Request $request
     * @return Response
     */
    public function exportExpiryReport(Request $request)
    {
        try {
            $query = Product::query();

            // Apply date range filters
            if ($request->filled('dateFrom')) {
                $query->where('registration_date', '>=', $request->dateFrom);
            }
            if ($request->filled('dateTo')) {
                $query->where('registration_date', '<=', $request->dateTo);
            }

            // Apply product range filters
            if ($request->filled('productRangeFrom')) {
                $query->where('registration_no', '>=', $request->productRangeFrom);
            }
            if ($request->filled('productRangeTo')) {
                $query->where('registration_no', '<=', $request->productRangeTo);
            }

            // Apply expiry date filter
            if ($request->filled('expiryBefore')) {
                $query->where('registration_expiry_date', '<=', $request->expiryBefore);
            }

            // Apply status filter
            if ($request->filled('registrationStatus')) {
                $query->where('status', $request->registrationStatus);
            }

            // Apply registration type filter
            if ($request->filled('registrationType') && $request->registrationType !== 'All') {
                $query->where('registration_type', $request->registrationType);
            }

            // Apply product type filter
            if ($request->filled('productType') && $request->productType !== 'All') {
                $query->where('product_classification', $request->productType);
            }

            $products = $query->orderBy('registration_expiry_date', 'asc')->get();

            // Prepare CSV headers
            $headers = [
                'Content-Type' => 'text/csv',
                'Content-Disposition' => 'attachment; filename="expiry_report_' . now()->format('Y-m-d_H-i-s') . '.csv"',
            ];

            // Generate CSV content
            $callback = function() use ($products) {
                $file = fopen('php://output', 'w');

                // Add headers
                fputcsv($file, [
                    'Registration No',
                    'Product Name',
                    'Company',
                    'Registration Date',
                    'Expiry Date',
                    'Status',
                    'Registration Type',
                    'Product Type',
                    'Active Ingredients'
                ]);

                // Add data rows
                foreach ($products as $product) {
                    fputcsv($file, [
                        $product->registration_no,
                        $product->trade_name,
                        $product->company,
                        $product->registration_date ? $product->registration_date->format('Y-m-d') : 'N/A',
                        $product->registration_expiry_date ? $product->registration_expiry_date->format('Y-m-d') : 'N/A',
                        $product->status,
                        $product->registration_type ?? 'N/A',
                        $product->product_classification ?? 'N/A',
                        $product->active_ingredients
                    ]);
                }

                fclose($file);
            };

            return response()->stream($callback, 200, $headers);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error exporting expiry report',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get registration numbers for dropdown
     *
     * @return JsonResponse
     */
    public function getRegistrationNumbers(): JsonResponse
    {
        try {
            $registrationNumbers = Product::select('registration_no')
                                       ->distinct()
                                       ->whereNotNull('registration_no')
                                       ->orderBy('registration_no')
                                       ->pluck('registration_no');

            return response()->json([
                'success' => true,
                'message' => 'Registration numbers retrieved successfully',
                'data' => $registrationNumbers
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error retrieving registration numbers',
                'error' => $e->getMessage()
            ], 500);
        }
    }
}
