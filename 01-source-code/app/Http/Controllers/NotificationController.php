<?php

namespace App\Http\Controllers;

use App\Models\NotificationContrat;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class NotificationController extends Controller
{
    /** Les 30 dernières notifications de l'utilisateur connecté (JSON). */
    public function index(Request $request): JsonResponse
    {
        $notifications = NotificationContrat::where('id_utilisateur', $request->user()->id_utilisateur)
            ->orderByDesc('id_notification')
            ->limit(30)
            ->get(['id_notification', 'type', 'message', 'lu', 'id_contrat', 'created_at']);

        return response()->json($notifications);
    }

    /** Marque une notification comme lue (uniquement si elle appartient à l'utilisateur). */
    public function lire(Request $request, int $id): JsonResponse
    {
        $notification = NotificationContrat::where('id_notification', $id)
            ->where('id_utilisateur', $request->user()->id_utilisateur)
            ->firstOrFail();

        if (! $notification->lu) {
            $notification->lu = true;
            $notification->save();
        }

        return response()->json(['ok' => true]);
    }
}
