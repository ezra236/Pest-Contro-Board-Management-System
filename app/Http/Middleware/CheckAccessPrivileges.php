<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use App\Models\User;
use Symfony\Component\HttpFoundation\Response;

class CheckAccessPrivileges
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next, string $privilege): Response
    {
        $user = Auth::user();

        if (!$user) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized. Please log in.',
            ], 401);
        }

        // Super admins have all privileges
        if ($user->role === 'super_admin') {
            return $next($request);
        }

        // Check if user has the required privilege
        $privileges = $user->access_privileges;
        
        if (!isset($privileges[$privilege]) || !$privileges[$privilege]) {
            return response()->json([
                'success' => false,
                'message' => 'Access denied. You do not have the required permission.',
            ], 403);
        }

        return $next($request);
    }
}
