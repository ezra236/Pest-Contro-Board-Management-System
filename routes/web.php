<?php

use Illuminate\Support\Facades\Route;


Route::get('/', function () {
    return view('welcome');
});
Route::get('/dashboard', function () {
    return view('Pages/dashboard');
});

// RegisteredProducts
Route::get('/pestControlProductDetails', function () {
    return view('Pages/RegisteredProducts/pestControlProductDetails');
});
Route::get('/analysisOfProducts', function () {
    return view('Pages/RegisteredProducts/analysisOfProducts');
});
Route::get('/renewalOfRegistration', function () {
    return view('Pages/RegisteredProducts/renewalOfRegistration');
});
Route::get('/registrationExpiryList', function () {
    return view('Pages/RegisteredProducts/registrationExpiryList');
});
Route::get('/productList', function () {
    return view('Pages/RegisteredProducts/productsList');
});
Route::get('/invoicing', function () {
    return view('Pages/RegisteredProducts/invoicing');
});

// PestControlProductDetails
Route::get('/addNew', function () {
    return view('Pages/RegisteredProducts/PestControlProductDetails/addNew');
});
