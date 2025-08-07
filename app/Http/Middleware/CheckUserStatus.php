<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

class CheckUserStatus
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next, ...$statuses): Response
    {
        $user = Auth::user();
        if (!$user) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized. Please log in.',
            ], 401);
        }

        // If no statuses specified, default to ACTIVE
        $allowed = $statuses ?: ['ACTIVE'];
        if (!in_array($user->status, $allowed)) {
            return response()->json([
                'success' => false,
                'message' => 'Your account status does not permit access to this resource.',
                'user_status' => $user->status,
            ], 403);
        }

        return $next($request);
    }
}
