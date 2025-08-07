<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Payment extends Model
{
    //
    use HasFactory;
    protected $table = 'Payment';
    protected $fillable = [
        'Registration No',
        'Licence No', 
        'Expiry', 
        'License Fee Paid', 
        'Receipt No', 
        'Dated',
        'M'
    ]; 
}
