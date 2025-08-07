<?php

namespace App\Http\Resources;

use Illuminate\Http\Resources\Json\JsonResource;

class RenewalResource extends JsonResource
{
    public function toArray($request)
    {
        return [
            'id' => $this->id,
            'registration_no' => $this->registration_no,
            'licence_no' => $this->licence_no,
            'expiry' => $this->expiry->format('Y-m-d'),
            'licence_fees_paid' => $this->licence_fees_paid,
            'receipt_no' => $this->receipt_no,
            'dated' => $this->dated->format('Y-m-d'),
            'status' => $this->status,
            'trade_name' => $this->trade_name,
            'company' => $this->company,
            'formulation' => $this->formulation,
            'product_id' => $this->product_id,
            'product' => $this->whenLoaded('product'),
            'is_expired' => $this->is_expired,
            'is_expiring' => $this->is_expiring,
            'created_at' => $this->created_at->format('Y-m-d H:i:s'),
            'updated_at' => $this->updated_at->format('Y-m-d H:i:s'),
        ];
    }
} 