<?php

namespace App\Http\Controllers\setup;

use Illuminate\Http\Request;
use App\Models\setup\Setting;
use App\Http\Controllers\Controller;

class SettingController extends Controller
{
    public function nextReceiptNo()
    {
        $setting = Setting::firstOrCreate(['key' => 'next_receipt_no'], ['value' => '1001']);
        return response()->json([
            'success' => true,
            'data' => $setting
        ]);
    }

    public function updateNextReceiptNo(Request $request)
    {
        $request->validate([
            'value' => 'required|numeric|min:1',
        ]);
        $setting = Setting::firstOrCreate(['key' => 'next_receipt_no']);
        $setting->value = $request->input('value');
        $setting->save();
        return response()->json([
            'success' => true,
            'message' => 'Next receipt number updated successfully',
            'data' => $setting
        ]);
    }
}