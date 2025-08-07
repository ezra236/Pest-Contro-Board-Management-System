<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Mail\OtpMail;
use App\Mail\WelcomeMail;
use App\Mail\ResetPasswordMail;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

class AuthController extends Controller
{
    /**
     * Register a new user
     */
    public function register(Request $request): JsonResponse
    {
        try {
            $validator = Validator::make($request->all(), [
                'name' => 'required|string|max:255',
                'email' => 'required|string|email|max:255|unique:users',
                'password' => 'required|string|min:8|confirmed',
                'phone_number' => 'required|string|max:20',
                'department' => 'required|string|max:255',
                'position' => 'nullable|string|max:255',
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Validation failed',
                    'errors' => $validator->errors()
                ], 422);
            }

            $otp = rand(100000, 999999);
            $user = User::create([
                'name' => $request->name,
                'email' => $request->email,
                'password' => Hash::make($request->password),
                'phone_number' => $request->phone_number,
                'department' => $request->department,
                'position' => $request->position,
                'otp' => $otp,
                'status' => 'PENDING',
                'role' => 'user',
            ]);

            // Send welcome email with OTP
            try {
                Mail::to($user->email)->send(new WelcomeMail($user, $otp));
            } catch (\Exception $mailException) {
                // Log mail error but don't fail the registration
                Log::error('Failed to send welcome email: ' . $mailException->getMessage());
            }

            return response()->json([
                'success' => true,
                'message' => 'User registered successfully. Please check your email for verification code.',
                'user' => $user
            ], 201);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Registration failed',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Login user
     */
    public function login(Request $request): JsonResponse
    {
        try {
            $validator = Validator::make($request->all(), [
                'email' => 'required|email',
                'password' => 'required',
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Validation failed',
                    'errors' => $validator->errors()
                ], 422);
            }

            if (!Auth::attempt($request->only('email', 'password'))) {
                return response()->json([
                    'success' => false,
                    'message' => 'Invalid credentials'
                ], 401);
            }

            $user = Auth::user();
            if (!$user) {
                return response()->json([
                    'success' => false,
                    'message' => 'User not authenticated'
                ], 401);
            }
            
            // Check user status
            if ($user->status !== 'ACTIVE') {
                Auth::logout(); // Log out the user since they can't proceed
                
                $message = match($user->status) {
                    'PENDING' => 'Your account is pending approval. Please contact an administrator to activate your account.',
                    'INACTIVE' => 'Your account has been deactivated. Please contact an administrator to reactivate your account.',
                    'SUSPENDED' => 'Your account has been suspended. Please contact an administrator for assistance.',
                    default => 'Your account status does not permit login. Please contact an administrator.'
                };

                return response()->json([
                    'success' => false,
                    'message' => $message,
                    'user_status' => $user->status
                ], 403);
            }
            
            $otp = rand(100000, 999999);
            $user->otp = $otp;
            $user->save();

            // Send OTP email
            try {
                Mail::to($user->email)->send(new OtpMail($user, $otp));
            } catch (\Exception $mailException) {
                // Log mail error but don't fail the login
                Log::error('Failed to send OTP email: ' . $mailException->getMessage());
            }

            return response()->json([
                'success' => true,
                'message' => 'Login successful. Please check your email for verification code.',
                'user' => $user
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Login failed',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Verify OTP
     */
    public function verifyOTP(Request $request): JsonResponse
    {
        try {
            $validator = Validator::make($request->all(), [
                'otp' => 'required|string|size:6',
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Invalid OTP format',
                    'errors' => $validator->errors()
                ], 422);
            }

            $user = User::where('otp', $request->otp)->first();

            if (!$user) {
                return response()->json([
                    'success' => false,
                    'message' => 'Invalid OTP'
                ], 401);
            }

            // Check user status before allowing OTP verification
            if ($user->status !== 'ACTIVE') {
                $message = match($user->status) {
                    'PENDING' => 'Your account is pending approval. Please contact an administrator to activate your account.',
                    'INACTIVE' => 'Your account has been deactivated. Please contact an administrator to reactivate your account.',
                    'SUSPENDED' => 'Your account has been suspended. Please contact an administrator for assistance.',
                    default => 'Your account status does not permit access. Please contact an administrator.'
                };

                return response()->json([
                    'success' => false,
                    'message' => $message,
                    'user_status' => $user->status
                ], 403);
            }

            $user->otp = null;
            $user->email_verified_at = now();
            $user->save();

            $token = $user->createToken('API Token')->plainTextToken;

            return response()->json([
                'success' => true,
                'message' => 'OTP verified successfully',
                'user' => $user,
                'token' => $token
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'OTP verification failed',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Resend OTP
     */
    public function resendOTP(Request $request): JsonResponse
    {
        try {
            $user = Auth::user();
            
            if (!$user) {
                return response()->json([
                    'success' => false,
                    'message' => 'User not found'
                ], 404);
            }

            // Check user status before allowing OTP resend
            if ($user->status !== 'ACTIVE') {
                $message = match($user->status) {
                    'PENDING' => 'Your account is pending approval. Please contact an administrator to activate your account.',
                    'INACTIVE' => 'Your account has been deactivated. Please contact an administrator to reactivate your account.',
                    'SUSPENDED' => 'Your account has been suspended. Please contact an administrator for assistance.',
                    default => 'Your account status does not permit access. Please contact an administrator.'
                };

                return response()->json([
                    'success' => false,
                    'message' => $message,
                    'user_status' => $user->status
                ], 403);
            }

            $otp = rand(100000, 999999);
            /** @var User $user */
            $user->otp = $otp;
            $user->save();

            // Send OTP email
            try {
                Mail::to($user->email)->send(new OtpMail($user, $otp));
            } catch (\Exception $mailException) {
                // Log mail error but don't fail the resend
                Log::error('Failed to send resend OTP email: ' . $mailException->getMessage());
            }

            return response()->json([
                'success' => true,
                'message' => 'OTP resent successfully. Please check your email.'
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to resend OTP',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Forgot password
     */
    public function forgotPassword(Request $request): JsonResponse
    {
        try {
            $validator = Validator::make($request->all(), [
                'email' => 'required|email|exists:users,email',
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Validation failed',
                    'errors' => $validator->errors()
                ], 422);
            }

            $user = User::where('email', $request->email)->first();
            $otp = rand(100000, 999999);
            $user->otp = $otp;
            $user->save();

            // Send password reset email
            try {
                Mail::to($user->email)->send(new ResetPasswordMail($user, $otp));
            } catch (\Exception $mailException) {
                // Log mail error but don't fail the password reset
                Log::error('Failed to send password reset email: ' . $mailException->getMessage());
            }

            return response()->json([
                'success' => true,
                'message' => 'Password reset OTP sent successfully. Please check your email.'
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to send reset OTP',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Reset password
     */
    public function resetPassword(Request $request): JsonResponse
    {
        try {
            $validator = Validator::make($request->all(), [
                'otp' => 'required|string|size:6',
                'password' => 'required|string|min:8|confirmed',
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Validation failed',
                    'errors' => $validator->errors()
                ], 422);
            }

            $user = User::where('otp', $request->otp)->first();

            if (!$user) {
                return response()->json([
                    'success' => false,
                    'message' => 'Invalid OTP'
                ], 401);
            }

            $user->password = Hash::make($request->password);
            $user->otp = null;
            $user->save();

            return response()->json([
                'success' => true,
                'message' => 'Password reset successfully'
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Password reset failed',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Logout user
     */
    public function logout(Request $request): JsonResponse
    {
        try {
            $request->user()->currentAccessToken()->delete();

            return response()->json([
                'success' => true,
                'message' => 'Logged out successfully'
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Logout failed',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get authenticated user
     */
    public function user(Request $request): JsonResponse
    {
        try {
            return response()->json([
                'success' => true,
                'user' => $request->user()
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to get user',
                'error' => $e->getMessage()
            ], 500);
        }
    }
} 