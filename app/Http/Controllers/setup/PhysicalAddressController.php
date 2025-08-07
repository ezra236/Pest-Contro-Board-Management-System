<?php

namespace App\Http\Controllers\setup;

use App\Models\setup\Company;
use App\Models\setup\Premises;
use Illuminate\Http\Request;
use App\Http\Controllers\Controller;

class PhysicalAddressController extends Controller
{
    public function index()
    {
        $companies = Company::with(['street.town', 'town', 'district', 'country'])->orderBy('name')->get();
        $premises = Premises::with(['street.town', 'licenseType', 'premisesType'])->orderBy('name')->get();
        
        return response()->json([
            'companies' => $companies,
            'premises' => $premises
        ]);
    }
}
