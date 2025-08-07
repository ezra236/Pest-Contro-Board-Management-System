<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;
use App\Models\User;

class UserController extends Controller
{
    /**
     * Update user profile information
     */
    public function updateProfile(Request $request)
    {
        try {
            $user = Auth::user();

            // Validate the request
            $validator = Validator::make($request->all(), [
                'name' => 'required|string|max:255',
                'email' => 'required|email|unique:users,email,' . $user->id,
                'phone_number' => 'nullable|string|max:20|unique:users,phone_number,' . $user->id,
                'department' => 'nullable|string|max:100',
                'position' => 'nullable|string|max:100',
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Validation failed',
                    'errors' => $validator->errors()
                ], 422);
            }

            // Update user profile
            $user->update([
                'name' => $request->name,
                'email' => $request->email,
                'phone_number' => $request->phone_number,
                'department' => $request->department,
                'position' => $request->position,
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Profile updated successfully',
                'user' => $user->fresh()
            ]);

        } catch (\Exception $e) {
            Log::error('Profile update error: ' . $e->getMessage());
            
            return response()->json([
                'success' => false,
                'message' => 'An error occurred while updating your profile',
                'errors' => []
            ], 500);
        }
    }

    /**
     * Change user password
     */
    public function changePassword(Request $request)
    {
        try {
            $user = Auth::user();

            // Validate the request
            $validator = Validator::make($request->all(), [
                'current_password' => 'required|string',
                'new_password' => 'required|string|min:8|confirmed',
                'new_password_confirmation' => 'required|string|min:8',
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Validation failed',
                    'errors' => $validator->errors()
                ], 422);
            }

            // Verify current password
            if (!Hash::check($request->current_password, $user->password)) {
                return response()->json([
                    'success' => false,
                    'message' => 'Current password is incorrect',
                    'errors' => [
                        'current_password' => ['The current password is incorrect.']
                    ]
                ], 422);
            }

            // Check if new password is different from current
            if (Hash::check($request->new_password, $user->password)) {
                return response()->json([
                    'success' => false,
                    'message' => 'New password must be different from current password',
                    'errors' => [
                        'new_password' => ['New password must be different from current password.']
                    ]
                ], 422);
            }

            // Update password
            $user->update([
                'password' => Hash::make($request->new_password)
            ]);

            // Revoke all tokens except current one to log out other sessions
            $currentToken = $user->currentAccessToken();
            $user->tokens()->where('id', '!=', $currentToken->id)->delete();

            return response()->json([
                'success' => true,
                'message' => 'Password changed successfully. You have been logged out of all other sessions.',
            ]);

        } catch (\Exception $e) {
            Log::error('Password change error: ' . $e->getMessage());
            
            return response()->json([
                'success' => false,
                'message' => 'An error occurred while changing your password',
                'errors' => []
            ], 500);
        }
    }

    /**
     * Get current user profile
     */
    public function profile()
    {
        try {
            $user = Auth::user();

            return response()->json([
                'success' => true,
                'message' => 'Profile retrieved successfully',
                'user' => $user
            ]);

        } catch (\Exception $e) {
            Log::error('Profile retrieval error: ' . $e->getMessage());
            
            return response()->json([
                'success' => false,
                'message' => 'An error occurred while retrieving your profile',
                'errors' => []
            ], 500);
        }
    }

    /**
     * Get all users with search, filtering, and pagination
     */
    public function getAllUsers(Request $request)
    {
        try {
            // Check if user is admin
            $currentUser = Auth::user();
            if (!in_array($currentUser->role, ['admin', 'super_admin'])) {
                return response()->json([
                    'success' => false,
                    'message' => 'Unauthorized. Admin access required.',
                    'errors' => []
                ], 403);
            }

            $query = User::query();

            // Search functionality
            if ($request->has('search') && !empty($request->search)) {
                $searchTerm = $request->search;
                $query->where(function ($q) use ($searchTerm) {
                    $q->where('name', 'LIKE', "%{$searchTerm}%")
                      ->orWhere('email', 'LIKE', "%{$searchTerm}%")
                      ->orWhere('department', 'LIKE', "%{$searchTerm}%")
                      ->orWhere('position', 'LIKE', "%{$searchTerm}%");
                });
            }

            // Filter by role
            if ($request->has('role') && !empty($request->role)) {
                $query->where('role', $request->role);
            }

            // Filter by status
            if ($request->has('status') && !empty($request->status)) {
                $query->where('status', $request->status);
            }

            // Get pagination parameters
            $perPage = $request->get('per_page', 10);
            $page = $request->get('page', 1);

            // Get paginated results
            $users = $query->orderBy('created_at', 'desc')->paginate($perPage, ['*'], 'page', $page);

            return response()->json([
                'success' => true,
                'message' => 'Users retrieved successfully',
                'users' => $users->items(),
                'pagination' => [
                    'current_page' => $users->currentPage(),
                    'last_page' => $users->lastPage(),
                    'per_page' => $users->perPage(),
                    'total' => $users->total(),
                    'from' => $users->firstItem(),
                    'to' => $users->lastItem(),
                ]
            ]);

        } catch (\Exception $e) {
            Log::error('Get users error: ' . $e->getMessage());
            
            return response()->json([
                'success' => false,
                'message' => 'An error occurred while retrieving users',
                'errors' => []
            ], 500);
        }
    }

    /**
     * Update user role and status
     */
    public function updateUser(Request $request, $id)
    {
        try {
            // Check if user is admin
            $currentUser = Auth::user();
            if (!in_array($currentUser->role, ['admin', 'super_admin'])) {
                return response()->json([
                    'success' => false,
                    'message' => 'Unauthorized. Admin access required.',
                    'errors' => []
                ], 403);
            }

            $user = User::findOrFail($id);

            // Prevent self-modification of role/status for safety
            if ($user->id === $currentUser->id) {
                return response()->json([
                    'success' => false,
                    'message' => 'You cannot modify your own role or status',
                    'errors' => []
                ], 422);
            }

            // Validate the request
            $validator = Validator::make($request->all(), [
                'role' => 'sometimes|string|in:user,admin,super_admin',
                'status' => 'sometimes|string|in:PENDING,ACTIVE,INACTIVE,SUSPENDED',
                'access_privileges' => 'sometimes|array',
                'access_privileges.can_view' => 'sometimes|boolean',
                'access_privileges.can_edit' => 'sometimes|boolean',
                'access_privileges.can_delete' => 'sometimes|boolean',
                'access_privileges.can_import' => 'sometimes|boolean',
                'access_privileges.can_export' => 'sometimes|boolean',
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Validation failed',
                    'errors' => $validator->errors()
                ], 422);
            }

            // Prevent non-super_admin from creating super_admin users
            if ($request->has('role') && $request->role === 'super_admin' && $currentUser->role !== 'super_admin') {
                return response()->json([
                    'success' => false,
                    'message' => 'Only super administrators can assign super admin role',
                    'errors' => []
                ], 403);
            }

            // Update user
            $updateData = [];
            if ($request->has('role')) {
                $updateData['role'] = $request->role;
            }
            if ($request->has('status')) {
                $updateData['status'] = $request->status;
            }
            if ($request->has('access_privileges')) {
                $updateData['access_privileges'] = $request->access_privileges;
            }

            $user->update($updateData);

            return response()->json([
                'success' => true,
                'message' => 'User updated successfully',
                'user' => $user->fresh()
            ]);

        } catch (\Exception $e) {
            Log::error('Update user error: ' . $e->getMessage());
            
            return response()->json([
                'success' => false,
                'message' => 'An error occurred while updating the user',
                'errors' => []
            ], 500);
        }
    }

    /**
     * Delete user
     */
    public function deleteUser($id)
    {
        try {
            // Check if user is admin
            $currentUser = Auth::user();
            if (!in_array($currentUser->role, ['admin', 'super_admin'])) {
                return response()->json([
                    'success' => false,
                    'message' => 'Unauthorized. Admin access required.',
                    'errors' => []
                ], 403);
            }

            $user = User::findOrFail($id);

            // Prevent self-deletion
            if ($user->id === $currentUser->id) {
                return response()->json([
                    'success' => false,
                    'message' => 'You cannot delete your own account',
                    'errors' => []
                ], 422);
            }

            // Prevent deletion of super_admin by non-super_admin
            if ($user->role === 'super_admin' && $currentUser->role !== 'super_admin') {
                return response()->json([
                    'success' => false,
                    'message' => 'Only super administrators can delete super admin accounts',
                    'errors' => []
                ], 403);
            }

            // Revoke all user tokens
            $user->tokens()->delete();

            // Delete user
            $user->delete();

            return response()->json([
                'success' => true,
                'message' => 'User deleted successfully'
            ]);

        } catch (\Exception $e) {
            Log::error('Delete user error: ' . $e->getMessage());
            
            return response()->json([
                'success' => false,
                'message' => 'An error occurred while deleting the user',
                'errors' => []
            ], 500);
        }
    }

    /**
     * Get user details by ID
     */
    public function getUserById($id)
    {
        try {
            // Check if user is admin
            $currentUser = Auth::user();
            if (!in_array($currentUser->role, ['admin', 'super_admin'])) {
                return response()->json([
                    'success' => false,
                    'message' => 'Unauthorized. Admin access required.',
                    'errors' => []
                ], 403);
            }

            $user = User::findOrFail($id);

            return response()->json([
                'success' => true,
                'message' => 'User retrieved successfully',
                'user' => $user
            ]);

        } catch (\Exception $e) {
            Log::error('Get user by ID error: ' . $e->getMessage());
            
            return response()->json([
                'success' => false,
                'message' => 'An error occurred while retrieving the user',
                'errors' => []
            ], 500);
        }
    }
} 