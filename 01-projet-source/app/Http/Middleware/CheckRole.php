<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class CheckRole
{
    public function handle(Request $request, Closure $next, string ...$roles): Response
    {
        $nomRole = $request->user()?->role?->nom_role;

        abort_unless(
            $nomRole && in_array($nomRole, $roles, true),
            403
        );

        return $next($request);
    }
}
?>