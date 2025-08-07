<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\ProductController;
use App\Http\Controllers\setup\PestController;
use App\Http\Controllers\setup\TownController;
use App\Http\Controllers\setup\UnitController;
use App\Http\Controllers\Api\RenewalController;
use App\Http\Controllers\setup\ActionController;
use App\Http\Controllers\setup\StreetController;
use App\Http\Controllers\setup\CompanyController;
use App\Http\Controllers\setup\CountryController;
use App\Http\Controllers\setup\LicenseController;
use App\Http\Controllers\setup\SettingController;
use App\Http\Controllers\setup\CurrencyController;
use App\Http\Controllers\setup\DistrictController;
use App\Http\Controllers\setup\DivisionController;
use App\Http\Controllers\setup\LocationController;
use App\Http\Controllers\setup\PremisesController;
use App\Http\Controllers\setup\ProductsController;
use App\Http\Controllers\setup\ProvinceController;
use App\Http\Controllers\setup\SituationController;
use App\Http\Controllers\setup\CompanyTypeController;
use App\Http\Controllers\setup\FormulationController;
use App\Http\Controllers\setup\LicenseTypeController;
use App\Http\Controllers\setup\SubLocationController;
use App\Http\Controllers\setup\PremisesTypeController;
use App\Http\Controllers\setup\ProductClassController;
use App\Http\Controllers\setup\SituationTypeController;
use App\Http\Controllers\setup\PhysicalAddressController;
use App\Http\Controllers\setup\ActiveIngredientController;
use App\Http\Controllers\setup\ProductMilestoneController;
use App\Http\Controllers\setup\ProductRegistrationTypeController;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| Here is where you can register API routes for your application. These
| routes are loaded by the RouteServiceProvider and all of them will
| be assigned to the "api" middleware group. Make something great!
|
*/

// Public authentication routes
Route::prefix('auth')->group(function () {
    // Registration and login
    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/login', [AuthController::class, 'login']);
    
    // OTP verification
    Route::post('/verify-otp', [AuthController::class, 'verifyOTP']);
    Route::post('/resend-otp', [AuthController::class, 'resendOTP']);
    
    // Password reset
    Route::post('/forgot-password', [AuthController::class, 'forgotPassword']);
    Route::post('/reset-password', [AuthController::class, 'resetPassword']);
});

// Public routes
Route::get('/products/filter-options', [ProductController::class, 'filterOptions']);

// Protected routes (require authentication)
Route::middleware(['auth:sanctum', 'user.status:ACTIVE'])->group(function () {
    // Auth routes
    Route::get('/user', [AuthController::class, 'user']);
    Route::post('/logout', [AuthController::class, 'logout']);
    
    // User profile routes
    Route::get('/user/profile', [UserController::class, 'profile']);
    Route::put('/user/profile', [UserController::class, 'updateProfile']);
    Route::post('/user/change-password', [UserController::class, 'changePassword']);
    
    // Admin routes
    Route::middleware(['admin'])->prefix('admin')->group(function () {
        Route::get('/users', [UserController::class, 'getAllUsers']);
        Route::get('/users/{id}', [UserController::class, 'getUserById']);
        Route::put('/users/{id}', [UserController::class, 'updateUser'])
            ->middleware('access.privileges:can_edit');
        Route::delete('/users/{id}', [UserController::class, 'deleteUser'])
            ->middleware('access.privileges:can_delete');
    });
    
    // Products routes
    Route::prefix('products')->group(function () {
        Route::get('/', [ProductController::class, 'index']);
        Route::post('/', [ProductController::class, 'store']);
        Route::get('/statistics', [ProductController::class, 'statistics']);
        Route::get('/expiring-soon', [ProductController::class, 'expiringSoon']);
        Route::get('/expiry-report', [ProductController::class, 'expiryReport']);
        Route::get('/expiry-report/export', [ProductController::class, 'exportExpiryReport'])
            ->middleware('access.privileges:can_export');
        Route::get('/registration-numbers', [ProductController::class, 'getRegistrationNumbers']);
        
        // Analytics routes
        Route::get('/analytics/overview', [ProductController::class, 'analyticsOverview']);
        Route::get('/analytics/registration-trends', [ProductController::class, 'registrationTrends']);
        Route::get('/analytics/expiry-forecast', [ProductController::class, 'expiryForecast']);
        Route::get('/analytics/pending-products', [ProductController::class, 'pendingProducts']);
        Route::get('/analytics/export-csv', [ProductController::class, 'exportAnalyticsCSV'])
            ->middleware('access.privileges:can_export');
        Route::get('/analytics/export-pdf', [ProductController::class, 'exportAnalyticsPDF'])
            ->middleware('access.privileges:can_export');
        
        Route::get('/{id}', [ProductController::class, 'show']);
        Route::put('/{id}', [ProductController::class, 'update'])
            ->middleware('access.privileges:can_edit');
        Route::delete('/{id}', [ProductController::class, 'destroy'])
            ->middleware('access.privileges:can_delete');
    });

    // Renewal routes
    Route::prefix('renewals')->group(function () {
        Route::get('/', [RenewalController::class, 'index']);
        Route::get('/{renewal}', [RenewalController::class, 'show']);
        Route::put('/{renewal}', [RenewalController::class, 'update'])
            ->middleware('access.privileges:can_edit');
        Route::post('/bulk-renew', [RenewalController::class, 'bulkRenew'])
            ->middleware('access.privileges:can_edit');
        Route::get('/export/csv', [RenewalController::class, 'exportCsv'])
            ->middleware('access.privileges:can_export');
    });

    // Access privileges test routes
    Route::prefix('test-privileges')->group(function () {
        Route::get('/can-view', function () {
            return response()->json(['message' => 'You have view access']);
        })->middleware('access.privileges:can_view');
        
        Route::get('/can-edit', function () {
            return response()->json(['message' => 'You have edit access']);
        })->middleware('access.privileges:can_edit');
        
        Route::get('/can-delete', function () {
            return response()->json(['message' => 'You have delete access']);
        })->middleware('access.privileges:can_delete');
        
        Route::get('/can-import', function () {
            return response()->json(['message' => 'You have import access']);
        })->middleware('access.privileges:can_import');
        
        Route::get('/can-export', function () {
            return response()->json(['message' => 'You have export access']);
        })->middleware('access.privileges:can_export');
    });

    // Setup routes
    Route::prefix('setup')->group(function () {
        Route::middleware(['auth', 'verified'])->group(function () {
            Route::get('registered-products', [ProductsController::class, 'index'])->name('registered-products');
            Route::resource('products', ProductsController::class)->except(['show']);
            Route::get('premises-licensing', [LicenseController::class, 'premisesLicensing'])->name('premises-licensing');
            Route::view('import-export-licensing', 'import-export-licensing')->name('import-export-licensing');
            Route::view('product-registration-process', 'product-registration-process')->name('product-registration-process');
            Route::view('setup-parameters-definitions', 'setup-parameters-definitions')->name('setup-parameters-definitions');
            Route::view('users-access-security', 'users-access-security')->name('users-access-security');
            Route::resource('provinces', ProvinceController::class);
            Route::resource('districts', DistrictController::class)->except(['show']);
            Route::resource('company-types', CompanyTypeController::class);
            Route::resource('companies', CompanyController::class)->except(['show']);
            Route::get('companies-export', [CompanyController::class, 'export'])->name('companies.export')
                ->middleware('access.privileges:can_export');
            Route::post('companies-import', [CompanyController::class, 'import'])->name('companies.import')
                ->middleware('access.privileges:can_import');
            Route::resource('locations', LocationController::class)->except(['show']);
            Route::resource('sub-locations', SubLocationController::class)->except(['show']);
            Route::resource('towns', TownController::class)->except(['show']);
            Route::get('towns/{town}', [TownController::class, 'show']);
            Route::resource('divisions', DivisionController::class);
            Route::resource('countries', CountryController::class)->except(['show']);
            Route::get('countries/{country}', [CountryController::class, 'show']);
            Route::resource('license-types', LicenseTypeController::class)->except(['show']);
            Route::resource('premises', PremisesController::class)->except(['show']);
            Route::get('premises/{premises}', [PremisesController::class, 'show']);
            Route::resource('licenses', LicenseController::class)->except(['show']);
            Route::get('licenses/{license}/renew', [LicenseController::class, 'renew'])->name('licenses.renew');
            Route::post('licenses/{license}/renew', [LicenseController::class, 'renewStore'])->name('licenses.renew.store')
                ->middleware('access.privileges:can_edit');
            Route::resource('premises-types', PremisesTypeController::class)->except(['show']);
            Route::get('premises-types/{premisesType}', [PremisesTypeController::class, 'show']);
            Route::resource('situation-types', SituationTypeController::class)->except(['show']);
            Route::get('situation-types-export', [SituationTypeController::class, 'export'])->name('situation-types.export')
                ->middleware('access.privileges:can_export');
            Route::post('situation-types-import', [SituationTypeController::class, 'import'])->name('situation-types.import')
                ->middleware('access.privileges:can_import');
            Route::resource('product-milestones', ProductMilestoneController::class);
            Route::get('product-milestones-print', [ProductMilestoneController::class, 'print'])->name('product-milestones.print');
            Route::get('product-milestones-pdf', [ProductMilestoneController::class, 'pdf'])->name('product-milestones.pdf')
                ->middleware('access.privileges:can_export');
            Route::get('product-milestones-export', [ProductMilestoneController::class, 'export'])->name('product-milestones.export')
                ->middleware('access.privileges:can_export');
            Route::post('product-milestones-import', [ProductMilestoneController::class, 'import'])->name('product-milestones.import')
                ->middleware('access.privileges:can_import');

            Route::get('/premises-license-types/listing', [LicenseTypeController::class, 'listingForm'])->name('premises-license-types.listing');
            Route::post('/premises-license-types/listing', [LicenseTypeController::class, 'generateListing'])->name('premises-license-types.generate-listing')
                ->middleware('access.privileges:can_export');

            Route::resource('product-registration-types', ProductRegistrationTypeController::class);
            Route::resource('pests', PestController::class);
            Route::resource('actions', ActionController::class);
            Route::get('actions-export', [ActionController::class, 'export'])->name('actions.export')
                ->middleware('access.privileges:can_export');
            Route::post('actions-import', [ActionController::class, 'import'])->name('actions.import')
                ->middleware('access.privileges:can_import');

            Route::get('product-classes-export', [ProductClassController::class, 'export'])->name('product-classes.export')
                ->middleware('access.privileges:can_export');
            Route::post('product-classes-import', [ProductClassController::class, 'import'])->name('product-classes.import')
                ->middleware('access.privileges:can_import');
            Route::resource('product-classes', ProductClassController::class);

            Route::resource('active-ingredients', ActiveIngredientController::class)->except(['show']);
            Route::get('active-ingredients-export', [ActiveIngredientController::class, 'export'])->name('active-ingredients.export')
                ->middleware('access.privileges:can_export');
            Route::post('active-ingredients-import', [ActiveIngredientController::class, 'import'])->name('active-ingredients.import')
                ->middleware('access.privileges:can_import');

            Route::get('license-types-export', [LicenseTypeController::class, 'export'])->name('license-types.export')
                ->middleware('access.privileges:can_export');
            Route::post('license-types-import', [LicenseTypeController::class, 'import'])->name('license-types.import')
                ->middleware('access.privileges:can_import');
            Route::post('license-types/bulk-delete', [LicenseTypeController::class, 'bulkDelete'])->name('license-types.bulk-delete')
                ->middleware('access.privileges:can_delete');

            Route::get('settings/next-receipt-no', [SettingController::class, 'nextReceiptNo'])->name('settings.next-receipt-no');
            Route::post('settings/next-receipt-no', [SettingController::class, 'updateNextReceiptNo'])->name('settings.update-next-receipt-no')
                ->middleware('access.privileges:can_edit');

            Route::resource('situations', SituationController::class);
            Route::get('situations/types', [SituationController::class, 'getTypes'])->name('situations.types');
            Route::get('situations-export', [SituationController::class, 'export'])->name('situations.export')
                ->middleware('access.privileges:can_export');
            Route::post('situations-import', [SituationController::class, 'import'])->name('situations.import')
                ->middleware('access.privileges:can_import');
            Route::post('situations/bulk-delete', [SituationController::class, 'bulkDelete'])->name('situations.bulk-delete')
                ->middleware('access.privileges:can_delete');

            Route::resource('formulations', FormulationController::class);
            Route::get('formulations-export', [FormulationController::class, 'export'])->name('formulations.export')
                ->middleware('access.privileges:can_export');
            Route::post('formulations-import', [FormulationController::class, 'import'])->name('formulations.import')
                ->middleware('access.privileges:can_import');
            Route::post('formulations/bulk-delete', [FormulationController::class, 'bulkDelete'])->name('formulations.bulk-delete')
                ->middleware('access.privileges:can_delete');

            Route::resource('units', UnitController::class);
            Route::get('units-export', [UnitController::class, 'export'])->name('units.export')
                ->middleware('access.privileges:can_export');
            Route::post('units-import', [UnitController::class, 'import'])->name('units.import')
                ->middleware('access.privileges:can_import');

            Route::resource('streets', StreetController::class);
            Route::get('streets-export', [StreetController::class, 'export'])->name('streets.export')
                ->middleware('access.privileges:can_export');
            Route::post('streets-import', [StreetController::class, 'import'])->name('streets.import')
                ->middleware('access.privileges:can_import');

            Route::get('premises-export', [PremisesController::class, 'export'])->name('premises.export')
                ->middleware('access.privileges:can_export');
            Route::post('premises-import', [PremisesController::class, 'import'])->name('premises.import')
                ->middleware('access.privileges:can_import');

            Route::get('physical-addresses', [PhysicalAddressController::class, 'index'])->name('physical-addresses.index');

            Route::resource('currencies', CurrencyController::class);
            Route::get('currencies-export', [CurrencyController::class, 'export'])->name('currencies.export')
                ->middleware('access.privileges:can_export');
            Route::post('currencies-import', [CurrencyController::class, 'import'])->name('currencies.import')
                ->middleware('access.privileges:can_import');

            Route::resource('situation-categories', \App\Http\Controllers\setup\SituationCategoryController::class)->except(['show']);
        });
    });
});

// Health check route
Route::get('/health', function () {
    return response()->json([
        'status' => 'ok',
        'message' => 'PCPB API is running',
        'timestamp' => now(),
    ]);
}); 