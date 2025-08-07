<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class RenewalRequest extends FormRequest
{
    public function authorize()
    {
        return true; // Add proper authorization logic based on your requirements
    }

    public function rules()
    {
        return [
            'registration_no' => 'required|string|max:255',
            'licence_no' => 'required|string|max:255',
            'expiry' => 'required|date|after:today',
            'licence_fees_paid' => 'required|numeric|min:0',
            'receipt_no' => 'required|string|max:255',
            'dated' => 'required|date',
            'status' => 'required|in:Active,Expired,Pending',
            'trade_name' => 'required|string|max:255',
            'company' => 'nullable|string|max:255',
            'formulation' => 'nullable|string|max:255',
            'product_id' => 'nullable|exists:products,id'
        ];
    }

    public function messages()
    {
        return [
            'registration_no.required' => 'Registration number is required',
            'licence_no.required' => 'License number is required',
            'expiry.required' => 'Expiry date is required',
            'expiry.after' => 'Expiry date must be a future date',
            'licence_fees_paid.required' => 'License fees are required',
            'licence_fees_paid.numeric' => 'License fees must be a number',
            'licence_fees_paid.min' => 'License fees cannot be negative',
            'receipt_no.required' => 'Receipt number is required',
            'dated.required' => 'Date is required',
            'status.required' => 'Status is required',
            'status.in' => 'Invalid status value',
            'trade_name.required' => 'Trade name is required',
            'product_id.exists' => 'Selected product does not exist'
        ];
    }
} 