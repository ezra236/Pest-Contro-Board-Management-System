<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Renewal;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use App\Http\Resources\RenewalResource;
use App\Http\Requests\RenewalRequest;
use Carbon\Carbon;
use Illuminate\Support\Facades\Response;

class RenewalController extends Controller
{
    public function index(Request $request)
    {
        $query = Renewal::query();

        // Apply filters
        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function($q) use ($search) {
                $q->where('registration_no', 'like', "%{$search}%")
                  ->orWhere('licence_no', 'like', "%{$search}%")
                  ->orWhere('trade_name', 'like', "%{$search}%")
                  ->orWhere('company', 'like', "%{$search}%");
            });
        }

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        if ($request->filled('company')) {
            $query->where('company', $request->company);
        }

        if ($request->filled('fee_range')) {
            [$min, $max] = explode('-', $request->fee_range);
            $query->whereBetween('licence_fees_paid', [$min, $max]);
        }

        // Apply sorting
        if ($request->filled('sort_by')) {
            $direction = $request->sort_direction === 'desc' ? 'desc' : 'asc';
            $query->orderBy($request->sort_by, $direction);
        } else {
            $query->latest();
        }

        // Get paginated results
        $renewals = $query->paginate($request->per_page ?? 10);

        // Get filter options
        $companies = Renewal::distinct()->pluck('company')->filter()->values();

        // Get statistics
        $statistics = [
            'total' => Renewal::count(),
            'active' => Renewal::active()->count(),
            'expiring' => Renewal::expiringWithin(30)->count(),
            'expired' => Renewal::expired()->count()
        ];

        return response()->json([
            'renewals' => RenewalResource::collection($renewals),
            'stats' => $statistics,
            'pagination' => [
                'total' => $renewals->total(),
                'per_page' => $renewals->perPage(),
                'current_page' => $renewals->currentPage(),
                'last_page' => $renewals->lastPage()
            ],
            'filter_options' => [
                'companies' => $companies
            ]
        ]);
    }

    public function show(Renewal $renewal)
    {
        return new RenewalResource($renewal->load('product'));
    }

    public function update(RenewalRequest $request, Renewal $renewal)
    {
        DB::beginTransaction();
        try {
            $renewal->renew($request->validated());
            DB::commit();
            return new RenewalResource($renewal);
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json(['message' => 'Failed to update renewal'], 500);
        }
    }

    public function bulkRenew(Request $request)
    {
        $request->validate([
            'renewal_ids' => 'required|array',
            'renewal_ids.*' => 'exists:renewals,id'
        ]);

        DB::beginTransaction();
        try {
            $renewals = Renewal::whereIn('id', $request->renewal_ids)->get();
            foreach ($renewals as $renewal) {
                $renewal->renew([
                    'status' => 'Active',
                    'expiry' => Carbon::now()->addYear(),
                    'dated' => Carbon::now()
                ]);
            }
            DB::commit();
            return response()->json(['message' => 'Renewals processed successfully']);
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json(['message' => 'Failed to process renewals'], 500);
        }
    }

    public function exportCsv(Request $request)
    {
        $query = Renewal::query();

        // Apply the same filters as index
        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function($q) use ($search) {
                $q->where('registration_no', 'like', "%{$search}%")
                  ->orWhere('licence_no', 'like', "%{$search}%")
                  ->orWhere('trade_name', 'like', "%{$search}%")
                  ->orWhere('company', 'like', "%{$search}%");
            });
        }

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        if ($request->filled('company')) {
            $query->where('company', $request->company);
        }

        if ($request->filled('fee_range')) {
            [$min, $max] = explode('-', $request->fee_range);
            $query->whereBetween('licence_fees_paid', [$min, $max]);
        }

        $renewals = $query->get();

        $headers = [
            'Content-Type' => 'text/csv',
            'Content-Disposition' => 'attachment; filename=renewals_' . date('Y-m-d') . '.csv',
            'Pragma' => 'no-cache',
            'Cache-Control' => 'must-revalidate, post-check=0, pre-check=0',
            'Expires' => '0'
        ];

        $callback = function() use ($renewals) {
            $file = fopen('php://output', 'w');
            
            // Add headers
            fputcsv($file, [
                'Registration No',
                'License No',
                'Product Name',
                'Company',
                'Expiry Date',
                'Status',
                'License Fees',
                'Receipt No',
                'Date',
                'Formulation'
            ]);

            // Add data rows
            foreach ($renewals as $renewal) {
                fputcsv($file, [
                    $renewal->registration_no,
                    $renewal->licence_no,
                    $renewal->trade_name,
                    $renewal->company,
                    $renewal->expiry->format('Y-m-d'),
                    $renewal->status,
                    $renewal->licence_fees_paid,
                    $renewal->receipt_no,
                    $renewal->dated->format('Y-m-d'),
                    $renewal->formulation
                ]);
            }

            fclose($file);
        };

        return Response::stream($callback, 200, $headers);
    }
} 